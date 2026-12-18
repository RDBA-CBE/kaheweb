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
  "How to apply for MBA",
  "B.Tech eligibility",
  "MBA eligibility",
  "Placement details",
  "Fee refund policy",
  "Lateral entry admission",
  "About KAHE",
  "Research",
  "International Affairs",
  "Library",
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
    "what is the eligibility for b tech": "B.Tech eligibility",
    "what is the eligibility for btech": "B.Tech eligibility",
    "what is the eligibility for mba": "MBA eligibility",
    "eligibility for mba": "MBA eligibility",
    "eligibility for b tech": "B.Tech eligibility",
    "eligibility for btech": "B.Tech eligibility",
    "b tech eligibility": "B.Tech eligibility",
    "list of courses": "List of courses",
    "ug programs": "UG programmes",
    "pg programs": "PG programmes",
    "list pg programmes": "PG programmes",
    "list ug programmes": "UG programmes",
    "undergraduate programmes": "UG programmes",
    "postgraduate programmes": "PG programmes",
    "post graduate programmes": "PG programmes",
    "under graduate programmes": "UG programmes",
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

/** Deeper prompts — used as follow-ups after a category, not on first screen. */
export const INITIAL_QUICK_PROMPTS = [
  "B.Tech eligibility",
  "MBA eligibility",
  "How to apply",
  "List of courses",
  "Hostel facilities",
  "Bus schedule",
  "Fee refund policy",
  "Admissions contact",
];

/** First screen: the most-asked visitor topics (each has a verified, accurate answer). */
export const WELCOME_SUGGESTIONS = [
  "How to apply",
  "Admissions process",
  "UG programmes",
  "PG programmes",
  "Scholarship information",
  "Placement details",
  "Hostel facilities",
  "Admissions contact",
].filter((label) => Boolean(matchVerifiedOption(label)));

/** Normalize to a comparable chip key (uses verified label when possible). */
export function suggestionKey(raw = "") {
  const matched = matchVerifiedOption(raw);
  return normalizeOption(matched || raw);
}

/**
 * Chips that resolve to the same/overlapping chatbot answer.
 * Asking one excludes the whole family from follow-up options.
 */
const SAME_RESPONSE_GROUPS = [
  // Same placement answer
  ["Placement & Career", "Placement details"],
  // Campus hub vs campus-life siblings (keep Hostel / Bus as separate)
  ["Campus life", "Sports facilities", "NCC and NSS", "Health facilities"],
  // Same courses hub answer
  ["Courses & Academics", "List of courses"],
  // Same programme-list wording
  ["PG programmes", "List PG programmes"],
  ["UG programmes", "List UG programmes"],
  // Same eligibility wording
  ["MBA eligibility", "What is the eligibility for MBA"],
  ["B.Tech eligibility", "What is the eligibility for B.Tech"],
];

/** Collapse near-duplicate chips (e.g. long eligibility wording → short label). */
function suggestionDedupKey(label = "") {
  const key = normalizeOption(label);
  if (/eligib/.test(key) && /\bmba\b/.test(key)) return "mba eligibility";
  if (/eligib/.test(key) && (/b\s*tech|btech|\bbe\b/.test(key)))
    return "b tech eligibility";
  if (/how to apply/.test(key) && /\bmba\b/.test(key)) return "how to apply for mba";
  if (/^how to apply$/.test(key)) return "how to apply";
  if (/\bpg\b/.test(key) && /program/.test(key)) return "pg programmes";
  if (/\bug\b/.test(key) && /program/.test(key)) return "ug programmes";
  if (/b\s*tech|btech/.test(key) && /list|program/.test(key) && !/eligib/.test(key))
    return "list b tech programmes";
  if (/placement/.test(key) && /(career|details|recruit|training|cell)/.test(key))
    return "placement topic";
  if (
    /campus\s*(and|&)?\s*facilit|campus life|sports facilit|ncc|nss|health facilit/.test(
      key
    )
  ) {
    return "campus topic";
  }
  if (/courses\s*(and|&)?\s*academic|list of courses/.test(key))
    return "courses hub topic";
  return key;
}

function expandSameResponseExcludes(raw = "") {
  const matched = matchVerifiedOption(raw) || String(raw || "").trim();
  if (!matched) return [];
  const key = suggestionDedupKey(matched);
  const out = new Set([suggestionKey(matched), key].filter(Boolean));

  for (const group of SAME_RESPONSE_GROUPS) {
    const hits = group.some(
      (label) => suggestionDedupKey(label) === key || suggestionKey(label) === suggestionKey(matched)
    );
    if (!hits) continue;
    for (const label of group) {
      out.add(suggestionKey(label));
      out.add(suggestionDedupKey(label));
    }
  }
  return [...out];
}

const TOPIC_EXCLUDE_RULES = [
  [/\b(campus.*facilit|facilit.*campus|major facilit|campus life|campus overview)\b/i, ["Campus & Facilities", "Campus life"]],
  [/\bhostel\b/i, ["Hostel facilities"]],
  [/\b(bus|transport)\b/i, ["Bus schedule"]],
  [/\bplacement\b/i, ["Placement & Career", "Placement details"]],
  [/\brecruit/i, ["Recruiting companies"]],
  [/\bscholarship\b/i, ["Scholarship information", "Fees & Scholarships"]],
  [/\brefund\b/i, ["Fee refund policy"]],
  [/\bhow to apply\b/i, ["How to apply"]],
  [/\badmission.*process|admission.*procedure\b/i, ["Admissions process"]],
  [/\badmission.*contact|contact.*admission|phone|email\b/i, ["Admissions contact"]],
  [/\b(location|address|where is kahe)\b/i, ["College location"]],
  [/\b(list of courses|courses offered|all courses|all program)/i, ["List of courses", "Courses & Academics"]],
  [/\bug\s+program/i, ["UG programmes"]],
  [/\bpg\s+program/i, ["PG programmes"]],
  [/\bmba\b.*\beligib|\beligib.*\bmba\b/i, ["MBA eligibility"]],
  [/\bb\.?tech\b.*\beligib|\beligib.*\bb\.?tech\b/i, ["B.Tech eligibility"]],
  [/\bexam\b/i, ["Exam notifications"]],
];

function extractTopicExcludesFromQuery(text = "") {
  const s = String(text || "").trim();
  if (!s) return [];
  const out = [];
  for (const [re, chips] of TOPIC_EXCLUDE_RULES) {
    if (re.test(s)) {
      for (const chip of chips) {
        out.push(...expandSameResponseExcludes(chip));
      }
    }
  }
  return out;
}

/**
 * Keep only verified website follow-ups / category chips that have a real answer.
 * Drops speculative chips, already-asked topics (including semantic matches from history), and same-response siblings.
 */
export function sanitizeSuggestions(
  list = [],
  fallback = [],
  { max = 14, exclude = [] } = {}
) {
  const cleaned = [];
  const seen = new Set();
  const excluded = new Set(
    (exclude || []).flatMap((x) => [
      ...expandSameResponseExcludes(x),
      ...extractTopicExcludesFromQuery(x),
    ])
  );

  const push = (raw) => {
    const matched = matchVerifiedOption(raw);
    if (!matched) return;
    const key = suggestionDedupKey(matched);
    if (seen.has(key) || excluded.has(key)) return;
    // Also block if any expanded family key already excluded
    for (const k of expandSameResponseExcludes(matched)) {
      if (excluded.has(k) || seen.has(k)) return;
    }
    seen.add(key);
    for (const k of expandSameResponseExcludes(matched)) seen.add(k);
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

  if (cleaned.length < 2) {
    for (const raw of INITIAL_QUICK_PROMPTS) {
      push(raw);
      if (cleaned.length >= Math.min(max, 3)) break;
    }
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
