#!/usr/bin/env node
/**
 * Regenerates data/chatbot/knowledgeBase.json from MegaMenu + JSON content.
 * Run: node scripts/build-chatbot-knowledge.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const mega = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/kahe/MegaMenu.json"), "utf8")
);

function flattenMenu(items, out = []) {
  for (const item of items || []) {
    if (item.link && item.link !== "#" && item.title) {
      out.push({
        title: item.title,
        link: item.link.replace(/\/$/, "") || item.link,
        desc: item.desc || "",
      });
    }
    if (item.children) flattenMenu(item.children, out);
    if (item.sub_children) flattenMenu(item.sub_children, out);
    if (item.menuItems) flattenMenu(item.menuItems, out);
  }
  return out;
}

const pages = [];
for (const section of mega.menuData || []) {
  flattenMenu(section.menuItems, pages);
}

const seen = new Set();
const uniquePages = pages.filter((p) => {
  if (!p.link || p.link === "#") return false;
  const key = p.link.toLowerCase();
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

function walkPages(dir, base = "") {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name.startsWith("[")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkPages(full, `${base}/${entry.name}`));
    } else if (/^page\.(js|jsx|tsx)$/.test(entry.name)) {
      results.push(base || "/");
    }
  }
  return results;
}

const routes = walkPages(path.join(ROOT, "app/kahe"), "/kahe");
for (const r of routes) {
  const link = r.replace(/\/$/, "") || r;
  if (!seen.has(link.toLowerCase())) {
    const title = link
      .split("/")
      .filter(Boolean)
      .pop()
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    uniquePages.push({ title, link, desc: "" });
    seen.add(link.toLowerCase());
  }
}

function isJunkSnippet(text = "") {
  const t = String(text || "").trim();
  if (!t) return true;
  // CSS / layout class dumps
  if (
    /\b(d-flex|flex-column|align-items|justify-content|shadow-none|bg-l|fs-\d|py-\d|h-100)\b/i.test(
      t
    )
  ) {
    return true;
  }
  // Generic mock banner used across many pages (not real page body content)
  if (
    /leading institution in the field of education, providing quality education and training/i.test(
      t
    )
  ) {
    return true;
  }
  if (t.includes("/images/")) return true;
  return false;
}

function extractText(obj, depth = 0, acc = []) {
  if (depth > 6 || acc.length > 40) return acc;
  if (typeof obj === "string") {
    const clean = obj
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (
      clean.length > 40 &&
      clean.length < 500 &&
      !isJunkSnippet(clean)
    ) {
      acc.push(clean);
    }
    return acc;
  }
  if (Array.isArray(obj)) {
    for (const v of obj.slice(0, 20)) extractText(v, depth + 1, acc);
    return acc;
  }
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      if (
        ["src", "bannerImg", "image", "img", "icon", "url", "clsname", "ulcls", "ConClsName", "bgcolor"].includes(
          k
        )
      )
        continue;
      if (
        typeof v === "string" &&
        [
          "title",
          "content",
          "desc",
          "caption",
          "name",
          "phone",
          "email",
          "address",
          "subtitle",
          "text",
        ].includes(k)
      ) {
        const clean = v
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (clean && !isJunkSnippet(clean)) acc.push(`${k}: ${clean}`);
      } else if (k !== "bannerCon") {
        // Skip generic bannerCon mock blurbs; keep real nested content
        extractText(v, depth + 1, acc);
      }
    }
  }
  return acc;
}

function walkJson(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJson(full, files);
    else if (entry.name.endsWith(".json")) files.push(full);
  }
  return files;
}

const jsonFiles = [
  ...walkJson(path.join(ROOT, "JSON")),
  ...walkJson(path.join(ROOT, "data/kahe")),
];

const knowledgeDocs = [];
for (const file of jsonFiles) {
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    const texts = extractText(data).slice(0, 15);
    if (texts.length === 0) continue;
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    const topic = rel
      .replace(/^JSON\//, "")
      .replace(/\.json$/, "")
      .replace(/\//g, " > ");
    knowledgeDocs.push({ source: rel, topic, snippets: texts });
  } catch {
    // skip
  }
}

const faqHints = [
  {
    q: "admissions / how to apply / eligibility",
    link: "/kahe/admissions",
    note: "Admissions overview, UG/PG/Research programmes, how to apply",
  },
  {
    q: "fees / fee structure",
    link: "/kahe/admissions",
    note: "Contact Admissions or submit enquiry for the latest fee details",
  },
  {
    q: "courses / programmes / departments",
    link: "/kahe/academics",
    note: "Engineering, Arts & Science, Architecture, Pharmacy",
  },
  {
    q: "hostel / accommodation",
    link: "/kahe/campus-life/hostel",
    note: "Campus hostel facilities",
  },
  {
    q: "placement / recruiters / jobs",
    link: "/kahe/placement",
    note: "Training & Placement cell and recruiting companies",
  },
  {
    q: "scholarship",
    link: "/kahe/scholarship",
    note: "Scholarship information",
  },
  {
    q: "exam / results / CIA / ESE",
    link: "/kahe/examinations",
    note: "Examination notifications, CIA, ESE",
  },
  {
    q: "library",
    link: "/kahe/academics/library",
    note: "Central library and LMS",
  },
  {
    q: "research / PhD / patents",
    link: "/kahe/research",
    note: "Research overview, guides, scholars, patents",
  },
  {
    q: "international / foreign admission",
    link: "/kahe/office-of-international-affairs",
    note: "Office of International Affairs",
  },
  {
    q: "bus / transport",
    link: "/kahe/bus-schedule",
    note: "Bus schedule",
  },
  {
    q: "contact / phone / email / address",
    link: "/kahe/admissions",
    note: "Admissions contact and campus address in Coimbatore",
  },
  {
    q: "NCC / NSS / YRC / campus life",
    link: "/kahe/campus-life",
    note: "Campus life activities and facilities",
  },
  {
    q: "vacancies / careers / jobs at KAHE",
    link: "/kahe/current-vacancies",
    note: "Current vacancies",
  },
  { q: "NIRF / ranking", link: "/kahe/nirf", note: "NIRF information" },
  {
    q: "gallery / photos",
    link: "/kahe/campus-life/gallery",
    note: "Campus gallery",
  },
  { q: "parents", link: "/kahe/parents", note: "Parents information" },
  {
    q: "students portal / student info",
    link: "/kahe/students",
    note: "Student related information",
  },
  { q: "TBI / incubation", link: "/kahe/tbi", note: "Technology Business Incubator" },
  { q: "RTI", link: "/kahe/rti", note: "Right to Information" },
];

const collegeFacts = {
  name: "Karpagam Academy of Higher Education (KAHE)",
  location:
    "Eachanari Post, Pollachi Main Road, Coimbatore – 641 021, Tamil Nadu, India",
  approvals:
    "Established under Section 3 of UGC Act 1956, approved by Ministry of Human Resource Development, Government of India",
  admissionsPhone: "+91 422 2980011 – 14",
  admissionsMobiles: ["9384049309", "9384049307", "9384049305"],
  admissionsEmail: "admissions@kahedu.edu.in",
  website: "https://kahedu.edu.in",
};

const outDir = path.join(ROOT, "data/chatbot");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "knowledgeBase.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      collegeFacts,
      pages: uniquePages,
      faqHints,
      knowledgeDocs,
    },
    null,
    2
  )
);

console.log(`Pages: ${uniquePages.length}`);
console.log(`Knowledge docs: ${knowledgeDocs.length}`);
console.log("Wrote data/chatbot/knowledgeBase.json");
