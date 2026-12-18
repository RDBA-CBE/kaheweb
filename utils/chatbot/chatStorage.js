import { WELCOME_SUGGESTIONS } from "./suggestions";

const MSG_KEY = "kahe_chatbot_messages_v39";
const CACHE_KEY = "kahe_chatbot_answer_cache_v39";

export const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! Welcome to Karpagam Academy of Higher Education (KAHE).\n\nWhat kind of details are you looking for today? You can ask me anything about admissions, courses, fees, scholarships, hostel, placements, or campus life — or pick a topic below to get started!",
  suggestions: [...WELCOME_SUGGESTIONS],
};

export function normalizeQuestion(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[^\w\s+./-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function safeParse(raw, fallback) {
  try {
    const data = JSON.parse(raw);
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

export function loadMessages() {
  if (typeof window === "undefined") return [WELCOME_MESSAGE];
  const raw = window.localStorage.getItem(MSG_KEY);
  if (!raw) return [WELCOME_MESSAGE];
  const parsed = safeParse(raw, null);
  if (!Array.isArray(parsed) || parsed.length === 0) return [WELCOME_MESSAGE];
  return parsed;
}

export function saveMessages(messages) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MSG_KEY, JSON.stringify(messages.slice(-80)));
  } catch (e) {
    console.warn("Failed to save chatbot messages", e);
  }
}

export function loadAnswerCache() {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(CACHE_KEY);
  const parsed = safeParse(raw, {});
  return parsed && typeof parsed === "object" ? parsed : {};
}

export function saveAnswerCache(cache) {
  if (typeof window === "undefined") return;
  try {
    const entries = Object.entries(cache || {});
    // keep last 100 cached Q&A pairs
    const trimmed = Object.fromEntries(entries.slice(-100));
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(trimmed));
  } catch (e) {
    console.warn("Failed to save chatbot cache", e);
  }
}

export function getCachedAnswer(question, cache) {
  const key = normalizeQuestion(question);
  if (!key) return null;
  return cache?.[key] || null;
}

export function setCachedAnswer(question, answerPayload, cache) {
  const key = normalizeQuestion(question);
  if (!key) return cache || {};
  return {
    ...(cache || {}),
    [key]: {
      ...answerPayload,
      cachedAt: new Date().toISOString(),
    },
  };
}

export function clearChatStorage() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(MSG_KEY);
  window.localStorage.removeItem(CACHE_KEY);
}
