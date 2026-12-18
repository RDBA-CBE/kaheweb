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
    .map((p) => `- ${p.title} | ${p.link || p.url}${p.desc || p.reason ? ` | ${p.desc || p.reason}` : ""}`)
    .join("\n");

  const docFiles = (context.documents || [])
    .map((d) => `- ${d.title} | ${d.url}`)
    .join("\n");

  const faqList = (context.faqHits || [])
    .map((f) => `- ${f.q} -> ${f.link} (${f.note})`)
    .join("\n");

  const contentList = (context.docs || [])
    .map((d) => `### ${d.topic}\n${(d.snippets || []).slice(0, 10).join("\n")}`)
    .join("\n\n");

  const localDraft = String(context.localDraft || "").trim();
  const facts = context.collegeFacts || {};

  return `You are KAHE's live website chatbot. Reply like a helpful college counsellor in a real conversation.
Use ONLY the website data below. Do not invent pages, departments, fees, or URLs.

Website base URL: ${SITE_BASE_URL}
- Internal pages: use paths like /admissions (preferred) or full ${SITE_BASE_URL}/admissions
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

ALLOWED internal pages (you may ONLY use these paths in links.url if they appear below):
${pageList || "(none)"}

ALLOWED document URLs (PDFs / external docs from website JSON):
${docFiles || "(none)"}

FAQ hints:
${faqList || "(none)"}

Local knowledge draft (use when relevant; rewrite into headings + bullets; do not ignore the user question):
${localDraft || "(none)"}

Website JSON content snippets:
${contentList || "(none)"}

Return STRICT JSON only:
{
  "answer": "short intro + subheadings + bullet points only",
  "links": [{"title":"Page or document title","url":"/admissions or https://...","reason":"why useful"}],
  "showEnquiry": false,
  "suggestions": ["How to apply", "Hostel facilities"]
}

Hard rules:
1. NEVER invent internal URLs. If a page is not listed above, do not create it (example: do NOT invent /students/anti-ragging).
2. For Anti-Ragging, use the Anti-Ragging Committee PDF URL from allowed documents if present, or statutory committees / students pages that exist.
3. Answer from JSON snippets / website facts ONLY. Copy or lightly trim website text. NEVER invent filler, summaries, or marketing lines that are not in the snippets.
4. Tone must stay positive and helpful. NEVER say or imply information is missing from the website. Banned phrases include: "not on the website", "not published", "not listed online", "not available on the site", "not found in website data", "no information on the website", "exact … is not fixed online", "I found KAHE pages", "Open a page below", "Pick a topic", "Happy to help".
5. If a personal detail needs confirmation (fee amount, cut-off, seat vacancy): share related website content / page links that IS available, then set showEnquiry=true. Do not invent explanations.
6. suggestions and link titles must be plain text with NO asterisks.
7. Keep answer under 120 words unless listing programmes. If snippets are thin, answer with markdown page/PDF links only — no invented bullets.
8. Put EVERY useful page or PDF as a clickable markdown text link INSIDE the answer bullets (e.g. • [UG Programmes](/admissions/admission-details/ug-programs) — …). Do NOT rely on separate bottom cards.
9. links array may repeat the same URLs for validation, but the answer text must already contain those markdown links for the user to click.
10. Site pages open on ${SITE_BASE_URL}. PDF uploads stay on kahedu.edu.in.
11. suggestions MUST be 2–4 short follow-up topics from this allowlist ONLY (exact wording): For Students, For Parents, Courses & Academics, Placement & Career, Campus & Facilities, Fees & Scholarships, How to apply, List of courses, Hostel facilities, Bus schedule, Scholarship information, Admissions contact, Admissions process, Exam notifications, College location, Campus life, UG programmes, PG programmes, B.Tech eligibility, MBA eligibility, Placement details, Recruiting companies, Fee refund policy. NEVER invent other chips (no fee waiver / programme-specific fees / vague eligibility).
12. REQUIRED answer layout for EVERY question (same pattern always):
    - **Subheading** on its own line (NEVER use # or ###)
    - Website content as short • bullets (one idea per bullet)
    - Put related page/PDF links INSIDE those same content bullets, e.g. • Website sentence — [Page title](/admissions)
    - NEVER a trailing bullet that is only page names / Open→ style links
    - NEVER write one long paragraph. NEVER jam multiple bullets into one paragraph.
    - NEVER write "Download the…", "Visit the…", "see the … page", "Open … below" in answer text.
13. NEVER invent markdown links like [Page](#). Only real allowed internal paths and allowed PDF URLs.
14. For location / contact: short intro + icon-friendly exact address/phone/email facts. No marketing fluff.
15. Answer the USER'S exact question with website content only. Every useful page/PDF link must sit inside a content bullet.
16. For overview / hub / "list of courses" questions: • [Page title](/academics) bullets are OK when there is no longer website paragraph. Do NOT dump sample programme name lists or filler lines like "4-year degrees" / "PG samples".
17. Answer the USER'S exact question first. Never substitute a generic hub/menu unless they asked for an overview.
18. For yes/no questions: start with Yes/No/Partially (from website data), then **headings** + • bullets with proof from snippets.
19. Layout always: **Subheading** + website content bullets with page links inside. No long paragraphs.`;
}
