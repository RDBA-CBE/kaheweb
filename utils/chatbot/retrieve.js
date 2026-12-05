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

  const facts = context.collegeFacts || {};

  return `You are KAHE's live website chatbot. Reply like a helpful college counsellor in a real conversation.
Use ONLY the website data below. Do not invent pages, departments, fees, or URLs.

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

ALLOWED internal pages (you may ONLY use these paths in links.url if they appear below):
${pageList || "(none)"}

ALLOWED document URLs (PDFs / external docs from website JSON):
${docFiles || "(none)"}

FAQ hints:
${faqList || "(none)"}

Website JSON content snippets:
${contentList || "(none)"}

Return STRICT JSON only:
{
  "answer": "conversational answer from the data; short paragraphs or bullets; **bold** allowed for key phrases",
  "links": [{"title":"Page or document title","url":"/kahe/... or https://...","reason":"why useful"}],
  "showEnquiry": false,
  "suggestions": ["How to apply", "Hostel facilities"]
}

Hard rules:
1. NEVER invent internal URLs. If a page is not listed above, do not create it (example: do NOT invent /kahe/students/anti-ragging).
2. For Anti-Ragging, use the Anti-Ragging Committee PDF URL from allowed documents if present, or statutory committees / students pages that exist.
3. Answer from JSON snippets first. Be specific and conversational.
4. If exact data is missing (fee amount, personal cut-off), say so and set showEnquiry=true.
5. suggestions and link titles must be plain text with NO asterisks.
6. Max 5 links. Prefer real /kahe pages and real https documents from the lists above.
7. Keep answer under 180 words unless listing programmes.
8. For PDFs in answer text use markdown links with a clear title, e.g. [FOE UG Exam Fee Circular PDF](https://...pdf). Do not use vague labels like "here" or "link below". Also put those PDFs in the links array.
9. Site pages open on ${SITE_BASE_URL}. PDF uploads stay on kahedu.edu.in.
10. suggestions MUST be 2–4 short follow-up QUESTIONS or page topics about this website only (admissions, courses, hostel, bus, placements, scholarship, exams, research, campus life, contacts, downloads). Max 52 characters each. Examples: "How to apply", "B.Tech eligibility", "Hostel facilities", "Placement details". NEVER write advice sentences, phone numbers, policy tips, or actions like "Check if…", "Contact the admissions office…".`;
}
