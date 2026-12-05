function stripStars(text = "") {
  return String(text)
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/\*/g, "")
    .trim();
}

/** Category hubs on the first screen. */
export const INITIAL_CATEGORIES = [
  "For Students",
  "For Parents",
  "Courses & Academics",
  "Placement & Career",
  "Campus & Facilities",
  "Fees & Scholarships",
];

/** Classic quick questions (also on first screen). */
export const INITIAL_QUICK_PROMPTS = [
  "What is the eligibility for B.Tech",
  "What is the eligibility for MBA",
  "How to apply",
  "List of courses",
  "Hostel facilities",
  "Bus schedule",
  "Scholarship information",
  "Admissions contact",
];

export const WELCOME_SUGGESTIONS = [
  ...INITIAL_CATEGORIES,
  ...INITIAL_QUICK_PROMPTS,
];

const SITE_TOPIC_RE =
  /\b(b\.?\s*e|b\.?\s*tech|mba|mca|bba|pharm|architect|eligib|how to apply|admission|course|programme|program|ug|pg|hostel|bus|transport|placement|recruiter|career|scholarship|exam|cia|ese|research|patent|campus|sports|ncc|nss|yrc|library|lms|fee|refund|contact|download|document|international|anti[- ]?ragging|committee|vision|about|student|parent|academic|facilit)/i;

const ADVICE_START_RE =
  /^(check if|contact the|submit your|call the|visit the|read the|see the|consider|ensure|make sure|please |you can|you should|try to|look at|refer to|go to)\b/i;

/**
 * Keep short website follow-ups / category chips.
 * Drops advice sentences, phone numbers, and long free-text tips.
 */
export function sanitizeSuggestions(list = [], fallback = [], { max = 14 } = {}) {
  const cleaned = [];
  const seen = new Set();

  const push = (text) => {
    const key = text.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    cleaned.push(text);
  };

  for (const raw of list || []) {
    const text = stripStars(raw).replace(/\s+/g, " ").trim();
    if (!text) continue;
    if (text.length < 6 || text.length > 56) continue;
    if (ADVICE_START_RE.test(text)) continue;
    if (/\+?\d[\d\s-]{6,}\d/.test(text)) continue;
    if ((text.match(/[.!]/g) || []).length > 0 && !/\?$/.test(text)) continue;
    if (!SITE_TOPIC_RE.test(text)) continue;
    push(text);
    if (cleaned.length >= max) break;
  }

  if (cleaned.length >= 2) return cleaned;

  for (const raw of fallback || []) {
    const text = stripStars(raw).replace(/\s+/g, " ").trim();
    if (!text) continue;
    push(text);
    if (cleaned.length >= max) break;
  }

  return cleaned.slice(0, max);
}
