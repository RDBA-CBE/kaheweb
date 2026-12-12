import fs from "fs";
import path from "path";

const ROOT = process.cwd();

const INTENT_ROUTES = [
  {
    id: "mba_eligibility",
    patterns: [/\bmba\b/i, /master of business/i],
    files: [
      "JSON/Admission/admissionPro.json",
      "JSON/Admission/PGProgramme.json",
      "JSON/Admission/how-to-apply.json",
      "JSON/Admission/overview.json",
      "JSON/ACADEMIC/Arts/dept_of_management.json",
    ],
    links: [
      {
        title: "Admission Procedure",
        url: "/kahe/admissions/admission-details/admission-procedure",
        reason: "Arts / Management / PG admission process",
      },
      {
        title: "PG Programmes",
        url: "/kahe/admissions/admission-details/pg-programs",
        reason: "MBA and other PG programmes",
      },
      {
        title: "Department of Management",
        url: "/kahe/academics/arts-science-and-humanities/department-of-management",
        reason: "MBA programme details",
      },
      {
        title: "How to Apply",
        url: "/kahe/admissions/admission-details/how-to-apply",
        reason: "Application steps",
      },
    ],
  },
  {
    id: "mca_eligibility",
    patterns: [/\bmca\b/i],
    files: [
      "JSON/Admission/admissionPro.json",
      "JSON/Admission/PGProgramme.json",
      "JSON/ACADEMIC/Arts/dept_of_ca.json",
    ],
    links: [
      {
        title: "PG Programmes",
        url: "/kahe/admissions/admission-details/pg-programs",
        reason: "MCA and PG programmes",
      },
      {
        title: "Admission Procedure",
        url: "/kahe/admissions/admission-details/admission-procedure",
        reason: "Admission process",
      },
    ],
  },
  {
    id: "btech_eligibility",
    patterns: [
      /b\.?\s*tech/i,
      /\bbtech\b/i,
      /\bb\.e\b/i,
      /\bbe\b/i,
      /engineering/i,
    ],
    files: [
      "JSON/Admission/admissionPro.json",
      "JSON/Admission/UGProgramme.json",
      "JSON/Admission/how-to-apply.json",
      "JSON/Admission/overview.json",
      "JSON/Admission/adminssion_detail.json",
    ],
    links: [
      {
        title: "Admission Procedure",
        url: "/kahe/admissions/admission-details/admission-procedure",
        reason: "Engineering admission process & eligibility",
      },
      {
        title: "UG Programmes",
        url: "/kahe/admissions/admission-details/ug-programs",
        reason: "B.E / B.Tech programme list",
      },
      {
        title: "How to Apply",
        url: "/kahe/admissions/admission-details/how-to-apply",
        reason: "Application steps",
      },
      {
        title: "Faculty of Engineering",
        url: "/kahe/academics/engineering",
        reason: "Engineering departments",
      },
    ],
  },
  {
    id: "admissions",
    patterns: [/admission/i, /apply/i, /how to join/i, /enrol/i, /enroll/i, /eligib/i],
    files: [
      "JSON/Admission/overview.json",
      "JSON/Admission/admissionPro.json",
      "JSON/Admission/how-to-apply.json",
      "JSON/Admission/UGProgramme.json",
      "JSON/Admission/PGProgramme.json",
    ],
    links: [
      {
        title: "Admissions",
        url: "/kahe/admissions",
        reason: "Admissions overview",
      },
      {
        title: "How to Apply",
        url: "/kahe/admissions/admission-details/how-to-apply",
        reason: "Application guide",
      },
      {
        title: "Admission Procedure",
        url: "/kahe/admissions/admission-details/admission-procedure",
        reason: "Programme-wise procedure",
      },
    ],
  },
  {
    id: "hostel",
    patterns: [/hostel/i, /accommodation/i, /residential/i],
    files: ["JSON/campus/hostel.json"],
    links: [
      {
        title: "Hostel",
        url: "/kahe/campus-life/hostel",
        reason: "Hostel facilities",
      },
    ],
  },
  {
    id: "placement",
    patterns: [/placement/i, /recruiter/i, /campus drive/i, /job/i],
    files: [
      "JSON/Training/overview.json",
      "JSON/Training/training_&_placements.json",
      "JSON/Training/RecruitingCompanies.json",
      "JSON/Training/Contact.json",
    ],
    links: [
      {
        title: "Training & Placement",
        url: "/kahe/placement",
        reason: "Placement cell",
      },
      {
        title: "Recruiting Companies",
        url: "/kahe/placement/recruiting-companies",
        reason: "Recruiters list",
      },
    ],
  },
  {
    id: "scholarship",
    patterns: [/scholarship/i, /financial aid/i],
    files: ["JSON/scholarship.json"],
    links: [
      {
        title: "Scholarship",
        url: "/kahe/scholarship",
        reason: "Scholarship details",
      },
    ],
  },
  {
    id: "exam",
    patterns: [/\bcia\b/i, /\bese\b/i, /examination/i, /exam notification/i, /timetable/i],
    files: [
      "JSON/Examination/CiaTest.json",
      "JSON/Examination/EseTest.json",
    ],
    links: [
      {
        title: "Examinations",
        url: "/kahe/examinations",
        reason: "Exam info",
      },
    ],
  },
  {
    id: "campus",
    patterns: [/campus life/i, /\bncc\b/i, /\bnss\b/i, /\byrc\b/i, /sports/i],
    files: [
      "JSON/campus/campusLife.json",
      "JSON/campus/sports.json",
      "JSON/campus/national-cadet-corps.json",
      "JSON/campus/nss.json",
      "JSON/campus/yrc.json",
    ],
    links: [
      {
        title: "Campus Life",
        url: "/kahe/campus-life",
        reason: "Campus activities",
      },
    ],
  },
  {
    id: "contact",
    patterns: [/contact/i, /phone/i, /email/i, /address/i, /location/i],
    files: ["JSON/Admission/overview.json", "JSON/Admission/admissionPro.json"],
    links: [
      {
        title: "Admissions Contact",
        url: "/kahe/admissions",
        reason: "Contact details",
      },
    ],
  },
];

function stripHtml(value = "") {
  return String(value)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function collectStrings(value, acc = [], depth = 0) {
  if (depth > 8 || acc.length > 120) return acc;
  if (typeof value === "string") {
    const clean = stripHtml(value);
    if (
      clean.length >= 20 &&
      clean.length <= 600 &&
      !clean.includes("/images/") &&
      !clean.startsWith("http")
    ) {
      acc.push(clean);
    }
    return acc;
  }
  if (Array.isArray(value)) {
    for (const item of value.slice(0, 40)) collectStrings(item, acc, depth + 1);
    return acc;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      if (["src", "bannerImg", "image", "img", "icon", "url", "target"].includes(key)) {
        continue;
      }
      if (typeof nested === "string" && ["title", "content", "desc", "bannerCon", "caption", "tabTi"].includes(key)) {
        const clean = stripHtml(nested);
        if (clean) acc.push(clean);
      } else {
        collectStrings(nested, acc, depth + 1);
      }
    }
  }
  return acc;
}

function readJson(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch {
    return null;
  }
}

function scoreAgainstQuery(text, query) {
  const hay = text.toLowerCase();
  const q = query.toLowerCase();
  let score = 0;

  const phrases = [
    "b.tech",
    "btech",
    "eligibility",
    "eligible",
    "entrance",
    "+2",
    "admission",
    "engineering",
    "hostel",
    "placement",
    "scholarship",
  ];
  for (const phrase of phrases) {
    if (q.includes(phrase) && hay.includes(phrase)) score += 8;
  }

  const tokens = q
    .replace(/[^a-z0-9+.\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);
  for (const token of tokens) {
    if (hay.includes(token)) score += 2;
  }
  return score;
}

function matchIntent(query) {
  // Programme-specific intents first (MBA before generic eligibility)
  for (const intent of INTENT_ROUTES) {
    if (intent.patterns.some((re) => re.test(query))) {
      return intent;
    }
  }
  return null;
}

function extractEngineeringAdmission(data) {
  if (!data?.Engineering) return null;
  return {
    title: data.Engineering.title || "Engineering",
    desc: stripHtml(data.Engineering.desc || ""),
    regulations: (data.Engineering.content || []).map((item) => ({
      title: item.title,
      url: item.url,
    })),
  };
}

function extractArtsAdmission(data) {
  if (!data?.programmes) return null;
  return {
    title: data.programmes.title || "Arts, Science, Commerce and Management",
    desc: stripHtml(data.programmes.desc || ""),
    regulations: (data.programmes.content || []).map((item) => ({
      title: item.title,
      url: item.url,
    })),
  };
}

function extractBtechPrograms(data) {
  const engineeringTab = data?.UgProgramme?.content?.find(
    (tab) => /engineering/i.test(tab.tabTi || "") || /engineering/i.test(tab.title || "")
  );
  if (!engineeringTab) return [];
  return (engineeringTab.items || [])
    .map((item) => stripHtml(item.content || ""))
    .filter(Boolean);
}

function extractPgPrograms(data, filterRe) {
  const tabs = data?.PgProgramme?.content || [];
  const out = [];
  for (const tab of tabs) {
    const items = [...(tab.items1 || []), ...(tab.items || [])];
    for (const item of items) {
      const name = stripHtml(item.content || "");
      if (!name) continue;
      if (filterRe && !filterRe.test(name)) continue;
      out.push(name);
    }
  }
  return out;
}

function extractManagementOverview(data) {
  const overview = data?.tabContent?.find((t) => t.tab === "Overview");
  const text = overview?.items?.[0]?.contents;
  return text ? stripHtml(text) : "";
}

function extractContactBits(data) {
  const facts = [];
  if (data?.admission?.content) facts.push(stripHtml(data.admission.content));
  if (data?.admission?.links) {
    for (const link of data.admission.links) {
      facts.push(`${stripHtml(link.title || "")} ${stripHtml(link.content || "")}`.trim());
    }
  }
  if (data?.phone?.content) {
    for (const block of data.phone.content) {
      const nums = (block.links || [])
        .map((l) => stripHtml(l.content || ""))
        .filter(Boolean)
        .join(", ");
      if (nums) facts.push(`${block.title}: ${nums}`);
    }
  }
  return facts.filter(Boolean);
}

export function liveSearchWebsiteData(query) {
  const intent = matchIntent(query);
  const facts = [];
  const links = [];
  const sources = [];

  const filesToScan = intent?.files?.length
    ? intent.files
    : [
        "JSON/Admission/admissionPro.json",
        "JSON/Admission/UGProgramme.json",
        "JSON/Admission/overview.json",
        "JSON/About/Overview.json",
        "JSON/Training/overview.json",
        "JSON/campus/hostel.json",
        "JSON/scholarship.json",
      ];

  for (const rel of filesToScan) {
    const data = readJson(rel);
    if (!data) continue;
    sources.push(rel);

    if (rel.endsWith("admissionPro.json")) {
      const wantsEng =
        intent?.id === "btech_eligibility" ||
        /b\.?\s*tech|\bbtech\b|\bb\.e\b|engineering/i.test(query);
      const wantsMba =
        intent?.id === "mba_eligibility" ||
        intent?.id === "mca_eligibility" ||
        /\bmba\b|\bmca\b|management|pg\b|post.?graduate/i.test(query);

      if (wantsEng) {
        const eng = extractEngineeringAdmission(data);
        if (eng?.desc) {
          facts.push({
            label: "Engineering admission / eligibility",
            text: eng.desc,
            score: 50,
          });
        }
        for (const reg of eng?.regulations || []) {
          if (reg.url) {
            links.push({
              title: reg.title || "Engineering regulations",
              url: reg.url,
              reason: "Official regulation PDF",
            });
          }
        }
      }

      if (wantsMba || (!wantsEng && /eligib|admission/i.test(query))) {
        const arts = extractArtsAdmission(data);
        if (arts?.desc) {
          facts.push({
            label: "Arts / Management / PG admission process",
            text: arts.desc,
            score: wantsMba ? 50 : 20,
          });
        }
        for (const reg of arts?.regulations || []) {
          if (reg.url) {
            links.push({
              title: reg.title || "FASCM regulations",
              url: reg.url,
              reason: "Official regulation PDF",
            });
          }
        }
      }

      for (const bit of extractContactBits(data)) {
        const engContact = /engineering/i.test(bit);
        if (wantsEng && engContact) {
          facts.push({ label: "Contact", text: bit, score: 20 });
        } else if (wantsMba && /arts|management|science/i.test(bit)) {
          facts.push({ label: "Contact", text: bit, score: 20 });
        } else if (!wantsEng && !wantsMba) {
          facts.push({ label: "Contact", text: bit, score: 8 });
        }
      }
    }

    if (rel.endsWith("UGProgramme.json") && intent?.id === "btech_eligibility") {
      const programs = extractBtechPrograms(data);
      if (programs.length) {
        facts.push({
          label: "B.E / B.Tech programmes at KAHE",
          text: programs.map((p, i) => `${i + 1}. ${p}`).join("\n"),
          score: 45,
        });
      }
    }

    if (rel.endsWith("PGProgramme.json")) {
      if (intent?.id === "mba_eligibility" || /\bmba\b/i.test(query)) {
        const mba = extractPgPrograms(data, /\bmba\b/i);
        const pgList = extractPgPrograms(data, null).slice(0, 12);
        if (mba.length) {
          facts.push({
            label: "MBA programme",
            text: `KAHE offers ${mba.join(", ")} under Faculty of Arts, Science, Commerce and Management.`,
            score: 48,
          });
        }
        if (pgList.length) {
          facts.push({
            label: "PG programmes",
            text: pgList.map((p, i) => `${i + 1}. ${p}`).join("\n"),
            score: 30,
          });
        }
      }
      if (intent?.id === "mca_eligibility" || /\bmca\b/i.test(query)) {
        const mca = extractPgPrograms(data, /\bmca\b/i);
        if (mca.length) {
          facts.push({
            label: "MCA programme",
            text: `KAHE offers ${mca.join(", ")}.`,
            score: 48,
          });
        }
      }
    }

    if (rel.includes("dept_of_management.json")) {
      const overview = extractManagementOverview(data);
      if (overview) {
        facts.push({
          label: "Department of Management",
          text: overview.slice(0, 520) + (overview.length > 520 ? "…" : ""),
          score: 40,
        });
      }
      const strength = data?.tabContent
        ?.find((t) => t.tab === "Programme")
        ?.programmes?.content?.find((p) => /post graduate/i.test(p.title || ""))
        ?.items?.[0];
      if (strength) {
        facts.push({
          label: "MBA intake",
          text: `Programme offered: ${strength}. Specialisations include Finance, Marketing, Human Resources, Management Information Systems and Operations Management.`,
          score: 42,
        });
      }
    }

    if (rel.endsWith("overview.json") || rel.includes("how-to-apply")) {
      const strings = collectStrings(data);
      for (const text of strings) {
        const score = scoreAgainstQuery(text, query);
        if (score > 0) facts.push({ label: path.basename(rel, ".json"), text, score });
      }
    }

    // Generic harvest for other files
    if (
      !rel.endsWith("admissionPro.json") &&
      !rel.endsWith("UGProgramme.json")
    ) {
      const strings = collectStrings(data);
      for (const text of strings) {
        const score = scoreAgainstQuery(text, query);
        if (score >= 4) facts.push({ label: path.basename(rel, ".json"), text, score });
      }
    }
  }

  // Broad scan across JSON if intent weak / few facts
  if (facts.filter((f) => f.score >= 8).length < 2) {
    const scanRoots = ["JSON/Admission", "JSON/ACADEMIC/Engineering", "JSON/Training"];
    for (const dir of scanRoots) {
      const fullDir = path.join(ROOT, dir);
      if (!fs.existsSync(fullDir)) continue;
      const files = fs.readdirSync(fullDir).filter((f) => f.endsWith(".json"));
      for (const file of files.slice(0, 20)) {
        const rel = path.join(dir, file);
        if (sources.includes(rel.replace(/\\/g, "/"))) continue;
        const data = readJson(rel);
        if (!data) continue;
        for (const text of collectStrings(data).slice(0, 30)) {
          const score = scoreAgainstQuery(text, query);
          if (score >= 6) {
            facts.push({ label: file.replace(".json", ""), text, score });
          }
        }
      }
    }
  }

  facts.sort((a, b) => b.score - a.score);
  const topFacts = [];
  const seen = new Set();
  for (const fact of facts) {
    const key = fact.text.slice(0, 120).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    topFacts.push(fact);
    if (topFacts.length >= 6) break;
  }

  const mergedLinks = [...(intent?.links || []), ...links];
  const uniqueLinks = [];
  const seenUrl = new Set();
  for (const link of mergedLinks) {
    if (!link?.url || seenUrl.has(link.url)) continue;
    seenUrl.add(link.url);
    uniqueLinks.push(link);
  }

  return {
    intent: intent?.id || null,
    facts: topFacts,
    links: uniqueLinks.slice(0, 6),
    sources: sources.slice(0, 8),
  };
}
