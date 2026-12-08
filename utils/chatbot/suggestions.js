function stripStars(text = "") {
  return String(text)
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/\*/g, "")
    .trim();
}

function normalizeOption(text = "") {
  return stripStars(text)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Only chips that map to a real local answer / page hub.
 * Anything not in this list is never shown as an option.
 */
export const VERIFIED_CHAT_OPTIONS = [
  "For Students",
  "For Parents",
  "Courses & Academics",
  "Placement & Career",
  "Campus & Facilities",
  "Fees & Scholarships",
  "What is the eligibility for B.Tech",
  "What is the eligibility for MBA",
  "How to apply",
  "List of courses",
  "Hostel facilities",
  "Bus schedule",
  "Scholarship information",
  "Admissions contact",
  "Admissions process",
  "Exam notifications",
  "College location",
  "Campus life",
  "Anti-ragging policy",
  "UG programmes",
  "PG programmes",
  "List B.Tech programmes",
  "List PG programmes",
  "How to apply for MBA",
  "B.Tech eligibility",
  "MBA eligibility",
  "Placement details",
  "Recruiting companies",
  "Training and Placement Cell",
  "Sports facilities",
  "NCC and NSS",
  "Health facilities",
  "Fee refund policy",
  "Lateral entry admission",
  "Support",
];

/** Always-available help chip (shown separately in the UI). */
export const SUPPORT_OPTION = "Support";

/** Site page opened when Support is clicked. */
export const SUPPORT_PAGE_PATH = "/kahe/admissions";

const VERIFIED_BY_KEY = new Map(
  VERIFIED_CHAT_OPTIONS.map((label) => [normalizeOption(label), label])
);

/** Optional aliases → canonical verified chip */
const ALIAS_TO_VERIFIED = new Map(
  Object.entries({
    students: "For Students",
    parents: "For Parents",
    "courses and academics": "Courses & Academics",
    "placement and career": "Placement & Career",
    "campus and facilities": "Campus & Facilities",
    "fees and scholarships": "Fees & Scholarships",
    "how to apply at kahe": "How to apply",
    "application form": "How to apply",
    "apply now": "How to apply",
    "list of courses": "List of courses",
    "ug programs": "UG programmes",
    "pg programs": "PG programmes",
    "undergraduate programmes": "UG programmes",
    "postgraduate programmes": "PG programmes",
    "scholarship opportunities": "Scholarship information",
    scholarships: "Scholarship information",
    "hostel and accommodation": "Hostel facilities",
    hostel: "Hostel facilities",
    "bus routes": "Bus schedule",
    transport: "Bus schedule",
    "admissions phone": "Admissions contact",
    "contact admissions": "Admissions contact",
    "admissions overview": "Admissions process",
    "campus overview": "Campus life",
    "anti ragging": "Anti-ragging policy",
    "exam notification": "Exam notifications",
    "where is the college": "College location",
    "campus address": "College location",
    "placement cell": "Training and Placement Cell",
    recruiters: "Recruiting companies",
    "refund policy": "Fee refund policy",
    "lateral entry": "Lateral entry admission",
    "lateral entry admission": "Lateral entry admission",
    leet: "Lateral entry admission",
    support: "Support",
    help: "Support",
    "need help": "Support",
    "customer support": "Support",
  }).map(([k, v]) => [normalizeOption(k), v])
);

/**
 * Return canonical verified chip label, or null if no matching result exists.
 */
export function matchVerifiedOption(raw = "") {
  const key = normalizeOption(raw);
  if (!key) return null;
  if (VERIFIED_BY_KEY.has(key)) return VERIFIED_BY_KEY.get(key);
  if (ALIAS_TO_VERIFIED.has(key)) return ALIAS_TO_VERIFIED.get(key);

  // Containment match against verified labels (short chips only)
  for (const [vKey, label] of VERIFIED_BY_KEY) {
    if (vKey.length < 8) continue;
    if (key === vKey) return label;
    if (key.includes(vKey) || vKey.includes(key)) {
      // Avoid weak matches like "fee" → everything with fee
      if (Math.min(key.length, vKey.length) < 10 && key !== vKey) continue;
      return label;
    }
  }
  return null;
}

/** True only when the message is exactly a known chip / hub label. */
export function isExactChatOption(raw = "") {
  const key = normalizeOption(raw);
  if (!key) return false;
  return VERIFIED_BY_KEY.has(key) || ALIAS_TO_VERIFIED.has(key);
}

/**
 * Local canned answers are for chips / short topic taps only.
 * Free-form user questions should go to AI (+ local fallback), not a generic hub menu.
 */
export function shouldUseLocalFirstAnswer(raw = "") {
  const text = String(raw || "").trim();
  if (!text) return false;
  if (isExactChatOption(text)) return true;

  const looksSpecific =
    /[?]/.test(text) ||
    text.length > 42 ||
    /\b(is|are|can|could|do|does|did|what|when|where|which|who|why|how|will|should|any|available|possible|tell me|explain|difference|vs|versus|eligible|eligibility|quota|lateral|refund|deadline|last date|required|documents?)\b/i.test(
      text
    );

  return !looksSpecific;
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
].filter((label) => Boolean(matchVerifiedOption(label)));

/** Normalize to a comparable chip key (uses verified label when possible). */
export function suggestionKey(raw = "") {
  const matched = matchVerifiedOption(raw);
  return normalizeOption(matched || raw);
}

/**
 * Keep only verified website follow-ups / category chips that have a real answer.
 * Drops speculative Mistral chips and options the user already asked in this chat.
 */
export function sanitizeSuggestions(
  list = [],
  fallback = [],
  { max = 14, exclude = [] } = {}
) {
  const cleaned = [];
  const seen = new Set();
  const excluded = new Set(
    (exclude || []).map((x) => suggestionKey(x)).filter(Boolean)
  );

  const push = (raw) => {
    const matched = matchVerifiedOption(raw);
    if (!matched) return;
    const key = normalizeOption(matched);
    if (seen.has(key) || excluded.has(key)) return;
    seen.add(key);
    cleaned.push(matched);
  };

  for (const raw of list || []) {
    push(raw);
    if (cleaned.length >= max) break;
  }

  if (cleaned.length >= 2) return cleaned;

  for (const raw of fallback || []) {
    push(raw);
    if (cleaned.length >= max) break;
  }

  return cleaned.slice(0, max);
}

/** Whether Support chip should show (hidden after user already asked Support). */
export function shouldShowSupportOption(exclude = []) {
  const excluded = new Set(
    (exclude || []).map((x) => suggestionKey(x)).filter(Boolean)
  );
  return !excluded.has(normalizeOption(SUPPORT_OPTION));
}
