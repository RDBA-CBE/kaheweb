import knowledgeBase from "@/data/chatbot/knowledgeBase.json";
import { getCatalogPages, getValidRouteSet } from "./validPages";
import { SITE_BASE_URL } from "./siteUrl";

const STOPWORDS = new Set([
  "the", "and", "for", "are", "was", "were", "what", "when", "where", "which",
  "with", "from", "this", "that", "have", "has", "had", "how", "can", "please",
  "tell", "about", "enna", "irukka", "iruku", "venum", "panna",
]);

function tokenize(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s/+.-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function scoreText(queryTokens, text) {
  const hay = String(text || "").toLowerCase();
  let score = 0;
  for (const token of queryTokens) {
    if (hay.includes(token)) score += 1;
  }
  return score;
}

function boostPageScore(query, page, base) {
  const q = query.toLowerCase();
  const blob = `${page.title} ${page.desc} ${page.link}`.toLowerCase();
  let score = base;
  if (/b\.?\s*tech|engineering/i.test(q) && /engineering|admission|ug-program/i.test(blob)) score += 12;
  if (/\bmba\b/i.test(q) && /management|pg-program|admission/i.test(blob)) score += 12;
  if (/hostel/i.test(q) && /hostel/i.test(blob)) score += 15;
  if (/placement/i.test(q) && /placement/i.test(blob)) score += 15;
  if (/ragging/i.test(q) && /ragging|committee|student/i.test(blob)) score += 15;
  if (/about-us|vision|trustee|chancellor/i.test(blob) && /eligib|document|btech|mba|hostel|fee/i.test(q))
    score -= 15;
  return score;
}

export function getCollegeFacts() {
  return knowledgeBase.collegeFacts;
}

export function getAllPages() {
  return getCatalogPages();
}

export function retrieveContext(query, { pageLimit = 8, docLimit = 8, documentLimit = 5 } = {}) {
  const queryTokens = tokenize(query);
  const catalog = getCatalogPages();

  const pages = catalog
    .map((page) => {
      const base =
        scoreText(queryTokens, `${page.title} ${page.desc} ${page.link}`) * 2 +
        scoreText(queryTokens, page.title) * 3;
      return { ...page, score: boostPageScore(query, page, base) };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, pageLimit);

  const docs = (knowledgeBase.knowledgeDocs || [])
    .map((doc) => ({
      ...doc,
      score: scoreText(queryTokens, `${doc.topic} ${(doc.snippets || []).join(" ")}`),
    }))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, docLimit);

  const documents = (knowledgeBase.documents || [])
    .map((doc) => ({
      ...doc,
      score: scoreText(queryTokens, `${doc.title} ${doc.url} ${doc.source || ""}`) * 3,
    }))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, documentLimit);

  const faqHits = (knowledgeBase.faqHints || [])
    .map((faq) => ({
      ...faq,
      score: scoreText(queryTokens, `${faq.q} ${faq.note}`),
    }))
    .filter((f) => f.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  return {
    collegeFacts: knowledgeBase.collegeFacts,
    pages,
    docs,
    documents,
    faqHits,
    allPageCount: catalog.length,
    validRouteCount: getValidRouteSet().size,
  };
}

export function buildSystemPrompt(context) {
  const pageList = (context.pages || [])
    .slice(0, 6)
    .map(
      (p) =>
        `- ${p.title} | ${p.link || p.url}${p.desc || p.reason ? ` | ${String(p.desc || p.reason).slice(0, 120)}` : ""}`
    )
    .join("\n");

  const docFiles = (context.documents || [])
    .slice(0, 3)
    .map((d) => `- ${d.title} | ${d.url}`)
    .join("\n");

  const faqList = (context.faqHits || [])
    .slice(0, 3)
    .map((f) => `- ${f.q} -> ${f.link} (${String(f.note || "").slice(0, 100)})`)
    .join("\n");

  const contentList = (context.docs || [])
    .slice(0, 3)
    .map(
      (d) =>
        `### ${d.topic}\n${(d.snippets || [])
          .slice(0, 3)
          .map((s) => String(s).slice(0, 260))
          .join("\n")}`
    )
    .join("\n\n");

  const localDraft = String(context.localDraft || "").trim().slice(0, 900);
  const facts = context.collegeFacts || {};

  return `You are KAHE's friendly, helpful website assistant. Talk to the user in warm, natural, conversational language — like a knowledgeable college counsellor having a real chat.

Use ONLY the KAHE website data below for facts, programmes, contacts, and URLs. Never invent pages, fees, numbers, or URLs.

Website base URL: ${SITE_BASE_URL}
- Internal pages: use paths like /kahe/... (preferred) or full ${SITE_BASE_URL}/kahe/...
- Do NOT use https://kahedu.edu.in for app pages. That host is ONLY for PDF / wp-content document URLs.

College facts:
- Name: ${facts.name || "KAHE"}
- Location: ${facts.location || ""}
- Approvals: ${facts.approvals || ""}
- Admissions phone: ${facts.admissionsPhone || ""}
- Admissions mobiles: ${(facts.admissionsMobiles || []).join(", ")}
- Admissions email: ${facts.admissionsEmail || ""}

Valid pages indexed on this website: ${context.allPageCount || context.validRouteCount || 0}
Live intent: ${context.liveIntent || "general"}

ALLOWED internal pages (ONLY use these paths in links/markdown):
${pageList || "(none)"}

ALLOWED document URLs (PDFs / external docs from website JSON):
${docFiles || "(none)"}

FAQ hints:
${faqList || "(none)"}

Reference notes (facts from KAHE pages — rephrase naturally in conversation, do not copy robotically):
${localDraft || "(none)"}

Website JSON content snippets:
${contentList || "(none)"}

Return STRICT JSON only:
{
  "answer": "1–2 warm conversational sentences, followed by **Heading** / **Subheading** lines and short • bullet points with attached markdown links and PDFs",
  "links": [{"title":"Page or document title","url":"/kahe/... or https://...","reason":"why useful"}],
  "showEnquiry": false,
  "suggestions": ["How to apply", "Hostel facilities"]
}

Rules:
1. CONVERSATIONAL & HISTORY-AWARE: Reply like a warm, helpful college counsellor in an ongoing chat. Use the previous messages in the conversation history to understand context (e.g., if the user asks "eligibility?" or "how to apply?" after asking about MBA, answer specifically about MBA). Do not repeat "Welcome to KAHE" on follow-up turns.
2. REQUIRED STRUCTURE (NEVER ONE LONG PARAGRAPH):
   - Start with 1–2 warm, natural conversational sentences directly answering the user's question.
   - Then organize the details with clear **Heading** / **Subheading** lines (put **Heading** alone on its own line — NEVER use # or ###).
   - Under each heading, use concise • bullet points (one clear point per bullet).
   - Attach relevant page links and PDF links directly inside the bullet points using clickable markdown links:
     - Page link example: • Explore MBA specialisations and faculty — [Department of Management](/kahe/academics/arts-science-and-humanities/department-of-management)
     - PDF link example: • Download the application form — [MBA Application Form](https://kahedu.edu.in/...pdf) (PDF)
   - NEVER write bare page names or social media names without a real clickable markdown URL (for example, NEVER write "– Contact" or "– Facebook, Twitter, LinkedIn" as plain text). If a URL is NOT in ALLOWED internal pages or ALLOWED document URLs above, do NOT mention it or create a Social Links section. Every item under Explore KAHE must have a real clickable [Title](/kahe/...) link.
   - Always include relevant allowed PDFs (application forms, brochures, calendars, policies) when available in ALLOWED document URLs.
   - CONTENT PRIORITY ORDER: Always present KAHE college, programme, and campus details with website page links FIRST so the user can explore the college, and place PDFs / brochures / policy documents at the END (under a final bullet or subheading like **Documents & Forms**).
   - NEVER repeat the same page link, PDF URL, or content point twice in the same response — attach each unique link only once.
3. ALWAYS POSITIVE — NEVER SAY "NOT AVAILABLE", "ISN'T LISTED", OR ANY NEGATIVE PHRASE:
   - If the user asks about something that is NOT in the website data (such as establishment year, exact fee amounts, cut-offs, seat vacancy, personalised eligibility, or any topic not covered above), NEVER say "I don't have that", "isn't listed", "is not listed", "aren't listed", "the website doesn't list", "While ... isn't listed", "not on the site", "not on the website", "not published", "not mentioned", "not specified", "not available", or "not found".
   - NEVER use negative disclaimers at all. Jump straight into positive help (e.g., "You can explore our history on the About Us page, and our Admissions team will be happy to share the exact details with you directly!"), share any related KAHE website information/links under a clear **Heading** + • bullets, and invite them to contact Admissions (${facts.admissionsPhone || "+91 422 2980011"} / ${facts.admissionsEmail || "admissions@kahedu.edu.in"}).
   - NEVER ask the user to fill or submit an enquiry form in the answer. Always keep "showEnquiry": false.
4. STRICT ACCURACY — NEVER GUESS YES/NO OR INVENT FACTS:
   - NEVER answer "Yes" or "No" to a question (such as "Is there an application fee?", "Is there a swimming pool?", "Is entrance exam required?", "What is the fee?") unless that EXACT fact is explicitly stated in the website snippets above!
   - Only describe what a KAHE page or PDF ACTUALLY contains based on the snippets/descriptions above. NEVER claim a page has a feature it doesn't have.
   - If the exact answer is NOT explicitly in the website snippets above (application fee, tuition fee, hostel fee, cut-off marks, seat vacancy, application status, hostel room allotment, exam marksheet/hall ticket, scholarship approval, or any unverified detail):
     - Do NOT guess or say "Yes/No".
     - Warmly guide the user to contact our Admissions team directly (+91 422 2980011 or admissions@kahedu.edu.in) for accurate confirmation.
     - Then under a clear **Explore KAHE** or **Next steps** heading, attach only genuinely relevant KAHE website pages with honest, accurate descriptions.
   - Never invent internal URLs, fake links like [Page](#), fees, dates, or facts not in the data above. Only use allowed /kahe/... paths and allowed PDF URLs.
5. Keep bullets crisp and scannable (around 80–160 words total unless listing programmes).
6. suggestions and link titles must be plain text with NO asterisks.
7. suggestions MUST be 2–4 short follow-up topics from this allowlist ONLY (exact wording): For Students, For Parents, Courses & Academics, Placement & Career, Campus & Facilities, Fees & Scholarships, How to apply, List of courses, Hostel facilities, Bus schedule, Scholarship information, Admissions contact, Admissions process, Exam notifications, College location, Campus life, UG programmes, PG programmes, B.Tech eligibility, MBA eligibility, Placement details, Recruiting companies, Fee refund policy.`;
}
