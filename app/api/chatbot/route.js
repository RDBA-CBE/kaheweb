import { NextResponse } from "next/server";
import { Mistral } from "@mistralai/mistralai";
import { buildSystemPrompt } from "@/utils/chatbot/retrieve";
import { buildLocalChatResponse } from "@/utils/chatbot/localAnswer";
import { filterValidLinks } from "@/utils/chatbot/validPages";
import {
  sanitizeSuggestions,
  shouldUseLocalFirstAnswer,
} from "@/utils/chatbot/suggestions";

const MISTRAL_TIMEOUT_MS = 14000;

/** Dedicated local FAQs that beat AI when website JSON snippets are incomplete. */
const STRONG_LOCAL_INTENTS = new Set([
  "support",
  "lateral_entry",
  "anti_ragging",
  "contact",
  "location",
  "bus",
  "how_to_apply",
  "scholarship",
  "for_students",
  "for_parents",
  "fees_hub",
  "campus_hub",
  "courses",
  "mba",
  "mba_eligibility",
  "mba_apply",
  "mca",
  "bba",
  "btech",
  "btech_eligibility",
  "architecture",
  "pharmacy",
  "ug_programmes",
  "pg_programmes",
  "research_programmes",
  "courses",
  "fees_hub",
  "scholarship",
  "fee_refund",
  "fees",
  "department_faculty",
  "placement",
  "about",
  "research",
  "international",
  "library",
]);
import {
  cleanAnswerText,
  hasJunkPlaceholderLinks,
} from "@/utils/chatbot/cleanAnswer";
import {
  cardsFromCollegeFacts,
  extractInfoCards,
  stripCardOverlapFromText,
} from "@/utils/chatbot/infoCards";
import { formatInlineLinkBullet, niceDocTitle } from "@/utils/chatbot/linkFormat";
import { MISTRAL_API_KEY, MISTRAL_MODEL } from "@/utils/constant.util";

const MODEL = MISTRAL_MODEL || "open-mistral-nemo";

function safeParseJson(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function stripStars(text = "") {
  return String(text)
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/\*/g, "")
    .trim();
}

function normalizeResponse(parsed, fallback, { excludeSuggestions = [] } = {}) {
  const links = Array.isArray(parsed?.links)
    ? parsed.links
        .filter(
          (l) =>
            l &&
            l.url &&
            (String(l.url).startsWith("/") ||
              /^https?:\/\//i.test(String(l.url)))
        )
        .map((l) => ({
          title: stripStars(l.title || "Open page"),
          url: String(l.url).startsWith("http")
            ? String(l.url)
            : String(l.url).replace(/\/$/, "") || l.url,
          reason: stripStars(l.reason || ""),
        }))
    : [];

  if (links.length === 0 && fallback?.links?.length) {
    links.push(
      ...fallback.links.map((l) => ({
        ...l,
        title: stripStars(l.title || "Open page"),
        reason: stripStars(l.reason || ""),
      }))
    );
  }

  // Drop hallucinated routes like /kahe/students/anti-ragging when page does not exist
  let safeLinks = filterValidLinks(links).slice(0, 6);

  let rawAnswer =
    (parsed?.answer && String(parsed.answer).trim()) ||
    fallback?.answer ||
    "I can help with admissions, academics, campus life, placements, and more. What would you like to know?";

  // Fake [Page](#) / broken "• :" answers → use website knowledge answer instead
  const looksBroken =
    hasJunkPlaceholderLinks(rawAnswer) ||
    /(^|\n)\s*•\s*:/.test(rawAnswer) ||
    /\boffers\s+\./i.test(rawAnswer) ||
    /\bDownload the\s+and\b/i.test(rawAnswer) ||
    /no separate (?:eligibility )?criteria|not mentioned beyond|are not mentioned|criteria are not (?:listed|published|available)/i.test(
      rawAnswer
    );

  if (looksBroken && fallback?.answer && String(fallback.answer).trim()) {
    rawAnswer = String(fallback.answer).trim();
    safeLinks = filterValidLinks(fallback.links || safeLinks).slice(0, 6);
    if (Array.isArray(fallback.infoCards)) {
      // keep for infoCards block below
    }
  }

  // Keep page/PDF markdown links inside the answer text (no separate bottom cards)
  let cleanedAnswer = cleanAnswerText(rawAnswer);
  for (const link of safeLinks) {
    const url = String(link?.url || "").trim();
    if (!url || cleanedAnswer.includes(url)) continue;
    const bullet = formatInlineLinkBullet({
      ...link,
      title: niceDocTitle(link),
    });
    if (bullet) cleanedAnswer += `\n${bullet}`;
  }

  // Prefer structured cards from local engine; only extract for pure contact/location intents
  let infoCards = Array.isArray(fallback?.infoCards)
    ? fallback.infoCards.filter((c) => c?.type && c?.value)
    : [];

  const intent = String(fallback?.context?.liveIntent || "");
  const keepContactInText = new Set([
    "how_to_apply",
    "documents",
    "admissions",
    "fees",
    "fees_hub",
    "scholarship",
    "mba",
    "mba_eligibility",
    "mba_apply",
    "mca",
    "btech",
    "btech_eligibility",
    "bba",
  ]);

  const looksLikeContactOrLocation =
    /eachanari|641\s*021|pollachi main road|admissions@|campus address|\blocation\b|\baddress\b|\bcontact\b|\bphone\b|\bemail\b/i.test(
      cleanedAnswer
    ) && !/\bbus\b|\broute\b|\bschedule\b|\bplacement\b|\bhostel\b/i.test(cleanedAnswer);

  if (
    !infoCards.length &&
    looksLikeContactOrLocation &&
    !keepContactInText.has(intent) &&
    (intent === "contact" || intent === "location" || intent === "support")
  ) {
    infoCards = extractInfoCards(cleanedAnswer);
  }
  if (
    intent === "location" &&
    !infoCards.some((c) => c.type === "location") &&
    /eachanari|641\s*021|pollachi main road/i.test(cleanedAnswer)
  ) {
    const fromFacts = cardsFromCollegeFacts(
      fallback?.context?.collegeFacts || {},
      { mode: "location" }
    );
    infoCards = [...fromFacts, ...infoCards];
  }

  if (infoCards.length && !keepContactInText.has(intent)) {
    cleanedAnswer = stripCardOverlapFromText(cleanedAnswer, infoCards);
  }

  return {
    answer: cleanedAnswer,
    links: [],
    infoCards,
    showEnquiry:
      typeof parsed?.showEnquiry === "boolean"
        ? parsed.showEnquiry
        : Boolean(fallback?.showEnquiry),
    suggestions: sanitizeSuggestions(
      Array.isArray(parsed?.suggestions) ? parsed.suggestions : [],
      fallback?.suggestions || [],
      { exclude: excludeSuggestions, max: 6 }
    ),
  };
}

function extractContent(result) {
  const content = result?.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part?.text) return part.text;
        if (part?.type === "text" && part?.text) return part.text;
        return "";
      })
      .join("")
      .trim();
  }
  return "";
}

export async function POST(request) {
  try {
    const body = await request.json();
    const message = String(body?.message || "").trim();
    const history = Array.isArray(body?.history) ? body.history.slice(-8) : [];

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const local = buildLocalChatResponse(message);
    const apiKey = MISTRAL_API_KEY;
    const intent = local?.context?.liveIntent || "";
    const strongLocal =
      STRONG_LOCAL_INTENTS.has(intent) &&
      String(local?.answer || "").trim().length > 60;
    const excludeSuggestions = [
      message,
      ...history
        .filter((m) => m?.role === "user" && m?.content)
        .map((m) => String(m.content)),
    ];
    const normOpts = { excludeSuggestions };

    // 1) Exact chips / short topic taps → local
    // 2) Strong FAQ intents (e.g. lateral entry) → local (AI may miss facts not in JSON snippets)
    // 3) Other free-form questions → AI, with local fallback
    if (!apiKey || shouldUseLocalFirstAnswer(message) || strongLocal) {
      return NextResponse.json({
        ...normalizeResponse(null, local, normOpts),
        source: "local",
      });
    }

    try {
      const mistral = new Mistral({ apiKey });
      const systemPrompt = buildSystemPrompt({
        ...local.context,
        localDraft: local.answer,
      });
      const messages = [
        { role: "system", content: systemPrompt },
        ...history
          .filter((m) => m?.role && m?.content)
          .map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: String(m.content).slice(0, 2000),
          })),
        {
          role: "user",
          content:
            `User question: ${message}\n\n` +
            "Reply ONLY to this question with relevant website facts. " +
            "Use **headings** and • bullet points. Do not give a generic menu unless they asked for an overview.",
        },
      ];

      const result = await Promise.race([
        mistral.chat.complete({
          model: MODEL,
          temperature: 0.2,
          responseFormat: { type: "json_object" },
          messages,
        }),
        new Promise((_, reject) => {
          const err = new Error("Mistral timeout");
          err.statusCode = 408;
          setTimeout(() => reject(err), MISTRAL_TIMEOUT_MS);
        }),
      ]);

      const content = extractContent(result);
      const parsed = safeParseJson(content);

      return NextResponse.json({
        ...normalizeResponse(parsed, local, normOpts),
        source: "mistral",
      });
    } catch (aiError) {
      const status =
        aiError?.statusCode || aiError?.status || aiError?.raw_status_code;
      const msg = aiError?.message || String(aiError);
      console.error("Mistral SDK error:", status, msg);

      let warning = "AI service unavailable; using website knowledge base.";
      if (status === 402) {
        warning =
          "Mistral billing is not active on this API key. Using website knowledge base.";
      } else if (status === 429) {
        warning =
          "Mistral rate limit reached. Using website knowledge base for now.";
      } else if (status === 408) {
        warning = "AI timed out; using website knowledge base.";
      }

      return NextResponse.json({
        ...normalizeResponse(null, local, normOpts),
        source: "local",
        warning,
      });
    }
  } catch (error) {
    console.error("Chatbot API error:", error);
    return NextResponse.json(
      { error: "Failed to process chatbot request" },
      { status: 500 }
    );
  }
}
