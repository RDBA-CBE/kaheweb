import { NextResponse } from "next/server";
import { buildSystemPrompt } from "@/utils/chatbot/retrieve";
import { buildLocalChatResponse } from "@/utils/chatbot/localAnswer";
import { filterValidLinks } from "@/utils/chatbot/validPages";
import {
  isExactChatOption,
  sanitizeSuggestions,
} from "@/utils/chatbot/suggestions";

const AI_TIMEOUT_MS = 14000;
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
import { GROQ_API_KEY, GROQ_MODEL } from "@/utils/constant.util";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS = Array.from(
  new Set([
    GROQ_MODEL,
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b",
  ]).values()
);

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

  // Repair "[Label] (https://...)" spacing so the link stays clickable
  cleanedAnswer = cleanedAnswer.replace(/\]\s+\((https?:\/\/|\/)/g, "]($1");

  // One link per URL per answer: drop lines that only repeat a seen link,
  // and turn repeated inline links into plain labels.
  {
    const seenUrls = new Set();
    const dedupedLines = [];
    for (const line of cleanedAnswer.split("\n")) {
      let out = line.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (full, label, url) => {
        const key = url.replace(/\/+$/, "").toLowerCase();
        if (seenUrls.has(key)) return label;
        seenUrls.add(key);
        return full;
      });
      const isOnlyBullet = /^[•\-\*]\s*$/.test(out.trim());
      const hadLinks = /\[[^\]]+\]\(/.test(line);
      if (isOnlyBullet || (hadLinks && !/[A-Za-z]{3,}/.test(out.replace(/\(PDF\)|•|\-|\*/g, "")))) {
        continue;
      }
      dedupedLines.push(out);
    }
    cleanedAnswer = dedupedLines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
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
    "location",
    "lateral_entry",
    "mba_eligibility",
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
    // Enquiry form is never auto-opened; users open it manually from the chat footer.
    showEnquiry: false,
    suggestions: sanitizeSuggestions(
      Array.isArray(parsed?.suggestions) ? parsed.suggestions : [],
      fallback?.suggestions || [],
      { exclude: excludeSuggestions, max: 6 }
    ),
  };
}

function extractGroqContent(result) {
  const content = result?.choices?.[0]?.message?.content;
  return typeof content === "string" ? content.trim() : "";
}

/**
 * Enrich short follow-up questions (e.g. "eligibility?", "how to apply?", "fees?")
 * with recent user messages so retrieval pulls the right KAHE pages & snippets.
 */
function buildRetrievalQuery(message, history = []) {
  const recentUserTurns = (history || [])
    .filter((m) => m?.role === "user" && m?.content)
    .map((m) => String(m.content).trim())
    .filter(Boolean)
    .slice(-2);

  if (!recentUserTurns.length) return message;

  // A message that names its own topic (e.g. "admission procedure", "hostel fees")
  // must NEVER be merged with older turns — the new question wins.
  const ownIntent = buildLocalChatResponse(message)?.context?.liveIntent || "general";
  if (ownIntent && ownIntent !== "general") return message;

  // Only true elliptical follow-ups ("and fees?", "what about it", "more details",
  // "eligibility?", "how to apply for that") borrow context from earlier turns.
  const isElliptical =
    /^(and|also|what about|how about|so|then|more|details?|tell me more|same|it|that|this|them|those|eligibility|fees?|apply)\b/i.test(
      message
    ) ||
    /\b(it|that|this|them|those|same)\b/i.test(message);

  if (!isElliptical) return message;
  return `${recentUserTurns.slice(-1).join(" ")} ${message}`.trim();
}

export async function POST(request) {
  try {
    const body = await request.json();
    const message = String(body?.message || "").trim();
    const isTamilInput = /[\u0B80-\u0BFF]/.test(message);
    const history = Array.isArray(body?.history) ? body.history.slice(-10) : [];

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const retrievalQuery = isExactChatOption(message)
      ? message
      : buildRetrievalQuery(message, history);
    const local = buildLocalChatResponse(retrievalQuery);
    const apiKey = GROQ_API_KEY;
    const excludeSuggestions = [
      message,
      ...history
        .filter((m) => m?.role === "user" && m?.content)
        .map((m) => String(m.content)),
    ];
    const normOpts = { excludeSuggestions };

    // Exact quick-chip taps → instant local hub; all typed user questions → Groq AI (with local fallback)
    // Intents where the website has no data to ground an AI answer → use the verified local answer
    const LOCAL_ONLY_INTENTS = new Set([
      "application_status",
      "live_info",
      "mous",
      "location",
      "ug_programmes",
      "pg_programmes",
      "affordability",
      "fees",
      "placement",
      "bus",
      "feedback",
      "campus",
      "lateral_entry",
      "mba_eligibility",
      "how_to_apply",
      "course_guidance",
      "greeting",
      "thanks",
      "bye",
      "capabilities",
      "exam_results",
      "human_help",
      "leadership",
    ]);
    if (
      !apiKey ||
      isExactChatOption(message) ||
      LOCAL_ONLY_INTENTS.has(local?.context?.liveIntent)
    ) {
      // Strict local answers: do not append unrelated intent-level PDFs/links
      const strictLocal = LOCAL_ONLY_INTENTS.has(local?.context?.liveIntent)
        ? { ...local, links: [] }
        : local;
      return NextResponse.json({
        ...normalizeResponse(null, strictLocal, normOpts),
        source: "local",
      });
    }

    try {
      const systemPrompt = buildSystemPrompt({
        ...local.context,
        localDraft: local.answer,
      });

      // Reply in the same language/script the user typed in (Tamil script → Tamil)
      const isTamilScript = isTamilInput;
      const languageRule = isTamilScript
        ? "LANGUAGE: The user wrote in Tamil script. Write the ENTIRE answer in Tamil script. Keep phone numbers, emails and URLs as they are. Do NOT reply in English. Use these exact Tamil spellings for place names: Coimbatore = கோயம்புத்தூர் (never கொழும்பு), Eachanari = ஈச்சனாரி, Pollachi = பொள்ளாச்சி, Post = அஞ்சல், Main Road = பிரதான சாலை, Tamil Nadu = தமிழ்நாடு, India = இந்தியா, College = கல்லூரி, Address = முகவரி, Phone = தொலைபேசி, Email = மின்னஞ்சல், Admissions = சேர்க்கைப் பிரிவு. Markdown link labels may stay in English page titles."
        : "LANGUAGE: Reply in clear English (Tanglish or English questions → English reply).";

      const messages = [
        { role: "system", content: `${systemPrompt}\n\n${languageRule}` },
        ...history
          .filter((m) => m?.role && m?.content)
          .slice(-4)
          .map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: String(m.content).slice(0, 500),
          })),
        {
          role: "user",
          content:
            `User message: ${message}\n\n` +
            "Start with 1–2 warm conversational sentences, then format the reply with clear **Headings** / **Subheadings** on their own lines and concise • bullet points with attached clickable page links and PDF links. Never write one long paragraph. " +
            "If the exact detail isn't in the website data, never say it's unavailable — stay positive and suggest contacting Admissions by phone/email. Do not ask the user to fill a form.",
        },
      ];

      let result = null;
      let lastError = null;
      for (const modelName of GROQ_MODELS) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
        try {
          const reqBody = {
            model: modelName,
            temperature: 0.4,
            messages,
          };
          if (modelName === GROQ_MODEL) {
            reqBody.response_format = { type: "json_object" };
          }
          const response = await fetch(GROQ_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            signal: controller.signal,
            body: JSON.stringify(reqBody),
          });
          const data = await response.json();
          if (response.ok) {
            result = data;
            break;
          }
          const err = new Error(
            data?.error?.message || `Groq API error (${response.status})`
          );
          err.statusCode = response.status;
          lastError = err;
          // On 429 rate limit, 400 json-format hiccup, 404 or 5xx, try next Groq model
          if (
            response.status === 429 ||
            response.status === 400 ||
            response.status === 404 ||
            response.status >= 500
          ) {
            continue;
          }
          throw err;
        } catch (err) {
          lastError = err;
          if (err?.name === "AbortError") continue;
          if (err?.statusCode && err.statusCode !== 429 && err.statusCode < 500) {
            throw err;
          }
        } finally {
          clearTimeout(timeoutId);
        }
      }

      if (!result) {
        throw lastError || new Error("All Groq models failed");
      }
      // (language handled via languageRule above)

      const content = extractGroqContent(result);
      const parsed = safeParseJson(content);

      return NextResponse.json({
        ...normalizeResponse(parsed, local, normOpts),
        source: "groq",
      });
    } catch (aiError) {
      const status =
        aiError?.name === "AbortError"
          ? 408
          : aiError?.statusCode || aiError?.status;
      const msg = aiError?.message || String(aiError);
      console.error("Groq API error:", status, msg);

      let warning = "AI service unavailable; using website knowledge base.";
      if (status === 429) {
        warning =
          "Groq rate limit reached. Using website knowledge base for now.";
      } else if (status === 408) {
        warning = "AI timed out; using website knowledge base.";
      }

      const fallbackNormalized = normalizeResponse(null, local, normOpts);
      if (isTamilInput) {
        // Local knowledge base is English; add a Tamil note so the user is not confused
        fallbackNormalized.answer =
          "தற்போது AI சேவை கிடைக்கவில்லை. விவரங்களுக்கு Admissions குழுவை +91 422 2980011 அல்லது admissions@kahedu.edu.in இல் தொடர்பு கொள்ளவும்.\n\n" +
          fallbackNormalized.answer;
      }
      return NextResponse.json({
        ...fallbackNormalized,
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
