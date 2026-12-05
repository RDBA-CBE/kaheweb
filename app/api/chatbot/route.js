import { NextResponse } from "next/server";
import { Mistral } from "@mistralai/mistralai";
import { buildSystemPrompt } from "@/utils/chatbot/retrieve";
import { buildLocalChatResponse } from "@/utils/chatbot/localAnswer";
import { filterValidLinks } from "@/utils/chatbot/validPages";
import { sanitizeSuggestions } from "@/utils/chatbot/suggestions";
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

function normalizeResponse(parsed, fallback) {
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
  const safeLinks = filterValidLinks(links).slice(0, 6);

  return {
    answer:
      (parsed?.answer && String(parsed.answer).trim()) ||
      fallback?.answer ||
      "I can help with admissions, academics, campus life, placements, and more. What would you like to know?",
    links: safeLinks,
    showEnquiry:
      typeof parsed?.showEnquiry === "boolean"
        ? parsed.showEnquiry
        : Boolean(fallback?.showEnquiry),
    suggestions: sanitizeSuggestions(
      Array.isArray(parsed?.suggestions) ? parsed.suggestions : [],
      fallback?.suggestions || []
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

    if (!apiKey) {
      return NextResponse.json({
        ...normalizeResponse(null, local),
        source: "local",
      });
    }

    try {
      const mistral = new Mistral({ apiKey });
      const systemPrompt = buildSystemPrompt(local.context);
      const messages = [
        { role: "system", content: systemPrompt },
        ...history
          .filter((m) => m?.role && m?.content)
          .map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: String(m.content).slice(0, 2000),
          })),
        { role: "user", content: message },
      ];

      const result = await mistral.chat.complete({
        model: MODEL,
        temperature: 0.2,
        responseFormat: { type: "json_object" },
        messages,
      });

      const content = extractContent(result);
      const parsed = safeParseJson(content);

      return NextResponse.json({
        ...normalizeResponse(parsed, local),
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
      }

      return NextResponse.json({
        ...normalizeResponse(null, local),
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
