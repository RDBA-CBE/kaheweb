import fs from "fs";
import path from "path";
import { liveSearchWebsiteData } from "./liveSearch";
import { retrieveContext } from "./retrieve";
import { filterValidLinks } from "./validPages";
import { cardsFromCollegeFacts } from "./infoCards";
import { isPdfUrl, niceDocTitle } from "./linkFormat";

const ROOT = process.cwd();

function readJson(rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch {
    return null;
  }
}

function stripHtml(v = "") {
  return String(v)
    .replace(/<br\s*\/?>/gi, ", ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/,(?:\s*,)+/g, ",")
    .replace(/\s+/g, " ")
    .trim();
}

function detectIntent(q) {
  const query = q.toLowerCase().trim();

  // Conversational turns (greetings, thanks, bye, "what can you do")
  if (/^(hi+|hello+|hey+|hai|vanakkam|namaste|good\s+(morning|afternoon|evening))\b[\s!.?]*$/.test(query))
    return "greeting";
  if (/^(thanks?|thank\s+you|thx|tq|nandri|ok\s+thanks?|okay\s+thanks?)\b[\s!.?]*$|\bthank\s+you\b|\bthanks\s+a\s+lot\b|\bnandri\b/.test(query))
    return "thanks";
  if (/^(bye+|goodbye|see\s+you|tata|good\s*night|bye\s+bye)\b[\s!.?]*$/.test(query))
    return "bye";
  // Frustrated / dismissive / "I don't understand" — apologise and guide, never repeat the last answer
  if (
    /\b(poda|podaa|venna|venam|vendam|vendaam|waste|useless|mokka|nonsense|stupid|idiot|irritat\w*|worst|enough)\b|understand\s+pann?ala|natural language|not understand|didn'?t understand|doesn'?t understand|purila|puriyala|puriyavillai|புரியல|புரியவில்லை/.test(
      query
    )
  )
    return "feedback";
  if (/what can you (do|help)|how can you help|who are you|what is this|how (do|can) (i )?use (this|you)|^help\s*me?$|^menu$/.test(query))
    return "capabilities";

  // Exam results / hall tickets / marksheets — not in website data; route to Examinations pages
  if (
    /\b(exam|semester|hall|university)\s*(results?|tickets?)\b|\bmarks?\s*sheets?\b|\bmarksheet\b|\brevaluation\b|\bre-?evaluation\b|\b(check|see|view|get|know|my)\s+(\w+\s+)?results?\b/.test(
      query
    )
  )
    return "exam_results";

  // Leadership / administration (KAHE is a Deemed University — no "principal" title on the site)
  if (
    /\b(principals?|principle|vice[- ]?chancellor|chancellor|registrar|deans?|head of (the )?(college|institution|university)|leadership|administration|management team|who (is|runs|heads)\b.*\b(kahe|college|university|institution))\b/.test(
      query
    )
  )
    return "leadership";

  // Human / counsellor requests
  if (/talk to (a |an )?(person|human|someone|staff|counsel+or|real person)|speak (to|with) (a |an )?(person|human|someone|staff|counsel+or)|human (agent|help)|real person/.test(query))
    return "human_help";

  // Support / help hub
  if (/^support\b|need help|customer support|^help$/.test(query)) return "support";

  // MoUs / collaborations — must come before contact/phone fallbacks
  if (/\b(mous?|memorandums?\s+of\s+understanding|collaborations?|partnerships?)\b/.test(query))
    return "mous";

  // First-screen category chips
  if (/^for\s+students?\b/.test(query) || query === "students") return "for_students";
  if (/^for\s+parents?\b/.test(query) || query === "parents") return "for_parents";
  if (/placement\s*&\s*career|placement and career/.test(query)) return "placement";
  if (/courses?\s*&\s*academics|courses and academics/.test(query)) return "courses";

  // Counselling-style "help me choose a course" questions — guide, don't dump a menu
  if (
    /(which|what)\s+(course|programme|program|branch|degree|stream)\b.*\b(choose|select|pick|suit|best|should i)|don'?t know (which|what).*(course|programme|program|branch)|help me (choose|decide|pick|select).*(course|programme|program|branch|degree)|confused.*(course|programme|program|branch)|(course|programme|program|branch) (selection|guidance|counsel+ing)/.test(
      query
    )
  )
    return "course_guidance";
  if (
    /campus\s*&\s*facilit|campus and facilit|campus\s+facilit|facilit(y|ies).*(on|in|at)\s+campus/.test(
      query
    )
  )
    return "campus_hub";
  if (/fees?\s*&\s*scholarship|fees and scholarship/.test(query)) return "fees_hub";

  // Specific FAQs before broad hubs (so "lateral entry admission?" ≠ admissions overview)
  if (/anti[-\s]?ragging|ragging/.test(query)) return "anti_ragging";

  // Faculty / staff of a department — before B.E / engineering hubs
  if (
    /facult(y|ies)|professors?|\bstaff\b|\bhod\b|teachers?|teaching staff/.test(
      query
    )
  ) {
    return "department_faculty";
  }

  if (
    /lateral\s*entry|\bleet\b|(diploma|d\.?\s*voc).*(b\.?\s*e|b\.?\s*tech|engineering|admission)|(b\.?\s*e|b\.?\s*tech).*(diploma|lateral)|direct (2nd|second|3rd|third)\s*sem/.test(
      query
    )
  ) {
    return "lateral_entry";
  }

  if (
    /documents?|testimonials?|certificates?|mark\s*sheets?|enclosures?|what (all )?need|papers required|required for admission/.test(
      query
    )
  ) {
    return "documents";
  }

  // Programme apply / eligibility before generic programme hubs
  // Campus / college location questions — always answer with the address + contact
  if (
    /where\s+is\s+(kahe|the\s+college|this\s+college|the\s+campus|the\s+university|karpagam)|\b(location|address|located|how\s+to\s+reach|directions)\b/.test(
      query
    ) &&
    !/\b(hostel|bus|room|campus life|sports|library)\b/.test(query)
  )
    return "location";

  if (/\bmba\b/.test(query) && /eligib/.test(query)) return "mba_eligibility";
  if (
    /\bmba\b/.test(query) &&
    /how to apply|apply for|application form|download application/.test(query)
  ) {
    return "mba_apply";
  }
  if (/\bmca\b/.test(query) && /eligib/.test(query)) return "mca";
  if (
    (/b\.?\s*tech|\bbtech\b|\bb\.e\b/.test(query) ||
      (/engineering/.test(query) && /eligib/.test(query))) &&
    /eligib/.test(query)
  ) {
    return "btech_eligibility";
  }
  if (/\bmba\b/.test(query)) return "mba";
  if (/\bmca\b/.test(query)) return "mca";
  if (/\bbba\b/.test(query)) return "bba";
  // Department name asks (CSE / ECE dept…) before generic B.E hub
  if (
    resolveDepartment(query) &&
    (/\b(dept|department)\b/.test(query) ||
      /\b(cse|ece|eee)\b/.test(query)) &&
    !/eligib|how to apply|admission|fee|cutoff/.test(query)
  ) {
    return "department_faculty";
  }
  if (/b\.?\s*tech|\bbtech\b|\bb\.e\b|engineering/.test(query)) return "btech";
  if (/b\.?arch|architecture|nata/.test(query)) return "architecture";
  if (/pharm|pharmacy/.test(query)) return "pharmacy";
  // Application status / tracking — website has NO status-tracker data, so answer accurately
  if (
    /(check|track|know|view|see|status).{0,25}(my\s+)?(admission|application).{0,15}(status)?|application\s+status|admission\s+status|application\s+(number|no\.?)\s+status|status\s+of\s+(my\s+)?(application|admission)/.test(
      query
    )
  )
    return "application_status";
  if (/how to apply|apply now|application form|download application/.test(query))
    return "how_to_apply";

  // Specific programme lists before broad "courses / programmes" hub
  if (
    /list\s+(pg|post\s*graduate)|^(pg|post\s*graduate)\s+(programmes?|courses?)$|\bpg (programmes?|courses?)\b|\bpost ?graduate (programmes?|courses?)\b/.test(
      query
    )
  ) {
    return "pg_programmes";
  }
  if (
    /list\s+(ug|under\s*graduate)|^(ug|under\s*graduate)\s+(programmes?|courses?)$|\bug (programmes?|courses?)\b|\bunder ?graduate (programmes?|courses?)\b/.test(
      query
    )
  ) {
    return "ug_programmes";
  }
  if (
    /list\s+(b\.?\s*tech|btech)|list b\.?\s*tech programmes?/.test(query)
  ) {
    return "btech";
  }
  if (
    /list\s+research|research programmes?|ph\.?d programmes?/.test(query)
  ) {
    return "research_programmes";
  }

  if (/fee\s*refund|refund policy/.test(query)) return "fee_refund";
  // Live / real-time availability questions (rooms, seats, vacancies, hall tickets)
  // The website publishes no live inventory, so answer honestly with Admissions + relevant page.
  if (
    /(availab\w*|vacanc\w*|seats?\s+left|room\s+allot\w*|allotment|hall\s*ticket)/.test(query) &&
    /(room|hostel|seat|vacanc|admission|course|program|hall\s*ticket|2026|2027|this year|next year|now|today)/.test(query)
  )
    return "live_info";
  // Affordability / cost-of-study questions — positive answer built from scholarship + refund content
  if (
    /afford|expensive|cheap|budget|low[- ]?cost|cost of (study|studying|education|the course|college|the programme|the program)|how much (does|will|would) (it|studying|the course|college|education|the programme)|is (studying|the college|kahe|the course) (costly|cost)/.test(
      query
    )
  )
    return "affordability";
  if (/fee|fees|tuition|hostel fee|cutoff|cut off/.test(query)) return "fees";
  if (/hostel|accommodation|boys hostel|girls hostel/.test(query))
    return "hostel";
  if (/bus|transport|route/.test(query)) return "bus";
  if (/scholarship|sc\/st|post matric/.test(query)) return "scholarship";
  // Internships / placements before "course" keyword (e.g. "during the course")
  if (
    /internship|internships|\binterns?\b|campus (?:placement|drive)|\bjobs?\b|velai|recruiter|placement|career|salary|package/.test(
      query
    )
  ) {
    return "placement";
  }
  if (/library|lms/.test(query)) return "library";
  if (/research|ph\.?d|patent|viva/.test(query)) return "research";
  if (/international|foreign|study in india|bon voyage/.test(query))
    return "international";
  if (/\bncc\b|\bnss\b|\byrc\b|campus life|\bsports?\b|\bathletic|\bplayground|\bgym\b|health facilit/.test(query))
    return "campus";
  if (/\bexam\b|\bcia\b|\bese\b|timetable|exam notification/.test(query))
    return "exam";
  if (/my result|marksheet|hall ticket/.test(query)) return "exam";
  if (
    /location|address|where (is|are)|situated|campus address|college location/.test(
      query
    )
  ) {
    return "location";
  }
  if (/contact|phone|email|reach|helpline/.test(query)) return "contact";
  if (
    /list of courses|courses?\s*&\s*academics|what courses|department|departments|^courses?$|^academics$|^programmes?$|^programs?$/.test(
      query
    )
  )
    return "courses";
  // Avoid matching "during the course" / "of course" as courses hub
  if (
    /(?:^|\b)(?:courses?|programmes?|programs?)(?:\b|$)/.test(query) &&
    !/during the course|of course|course of|coursework|course work/i.test(query)
  ) {
    return "courses";
  }
  if (/\blist of\b|academics/.test(query)) return "courses";
  if (
    /\babout\b|\bkahe\b|\bcollege\b|\buniversity\b|vision|\bmission\b/.test(
      query
    )
  )
    return "about";

  // Admissions hub only for overview-style asks — not every question that says "admission"
  if (
    /admission\s*process|admissions?\s*overview|^admissions?$|admissions process|how (can|do) i (get )?admission|join (kahe|this college|the university)/.test(
      query
    )
  ) {
    return "admissions";
  }

  return "general";
}

function links(...items) {
  return items.filter(Boolean);
}

function L(title, url, reason) {
  return { title, url, reason };
}

const FEE_REFUND_PDF =
  "https://kahedu.edu.in/n/wp-content/uploads/2023/07/fee-refund-policy.pdf";

function mdLink(label, url) {
  return `[${label}](${url})`;
}

/** Website sentence + page link inside the same bullet. */
function contentBullet(text, linkTitle, linkUrl) {
  const body = String(text || "").trim();
  if (!body) return "";
  if (linkTitle && linkUrl) {
    return `• ${body} — ${mdLink(linkTitle, linkUrl)}`;
  }
  return `• ${body}`;
}

/** Title + markdown page/PDF links only — no invented filler sentences. */
function linkOnlyAnswer(title, items = []) {
  const lines = items
    .filter((item) => item?.title && item?.url)
    .map((item) => `• ${mdLink(item.title, item.url)}`);
  return `**${title}**\n\n${lines.join("\n")}`.trim();
}

/**
 * Hub reply pattern: **Subheading** + website main content + page link in same bullet.
 * items: [{ title, url, text }]
 */
function hubContentAnswer(title, items = []) {
  const lines = items
    .filter((item) => item?.title && item?.url)
    .map((item) => {
      const text = String(item.text || "").trim() || item.title;
      return contentBullet(text, item.title, item.url);
    })
    .filter(Boolean);
  return `**${title}**\n\n${lines.join("\n")}`.trim();
}

/** MegaMenu page description (website copy) by path. */
function megaMenuDesc(linkPath = "") {
  const mega = readJson("data/kahe/MegaMenu.json");
  const want = String(linkPath || "")
    .replace(/\/$/, "")
    .toLowerCase();
  if (!want) return "";

  const walk = (items = []) => {
    for (const item of items) {
      const link = String(item?.link || "")
        .replace(/\/$/, "")
        .toLowerCase();
      if (link && (link === want || link.endsWith(want.replace(/^\/kahe/, "")))) {
        const desc = stripHtml(item.desc || "");
        if (desc) return desc;
      }
      const nested = walk(item.children || []);
      if (nested) return nested;
      const nested2 = walk(item.sub_children || []);
      if (nested2) return nested2;
      const nested3 = walk(item.menuItems || []);
      if (nested3) return nested3;
    }
    return "";
  };

  for (const section of mega?.menuData || []) {
    const hit = walk(section.menuItems || []);
    if (hit) return hit;
  }
  return "";
}

/** Faculty / tab titles from UG/PG/Research programme JSON. */
function programmeFaculties(relJson, rootKey) {
  const data = readJson(relJson);
  const tabs = data?.[rootKey]?.content || [];
  return tabs
    .map((t) => stripHtml(t.tabTi || t.title || ""))
    .filter(Boolean)
    .slice(0, 5)
    .join(", ");
}

/** Programme names grouped by faculty from UG/PG/Research JSON. */
function programmesByFaculty(relJson, rootKey) {
  const data = readJson(relJson);
  const tabs = data?.[rootKey]?.content || [];
  return tabs
    .map((tab) => {
      const faculty = stripHtml(tab.title || tab.tabTi || "");
      const programmes = [...(tab.items1 || []), ...(tab.items || [])]
        .map((i) => stripHtml(i.content || ""))
        .filter(Boolean);
      return { faculty, programmes };
    })
    .filter((g) => g.programmes.length);
}

/** Heading + faculty sections of programme names + page link. */
function programmeListAnswer(title, pageUrl, groups = []) {
  const lines = [`**${title}**`, ""];
  for (const g of groups) {
    if (g.faculty) lines.push(`**${g.faculty}**`);
    for (const name of g.programmes) lines.push(`• ${name}`);
    lines.push("");
  }
  const pageText =
    megaMenuDesc(pageUrl) ||
    `Full ${title.toLowerCase()} list on the admissions page`;
  const bullet = contentBullet(pageText, title, pageUrl);
  if (bullet) lines.push(bullet);
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Split website prose into sentence bullets (no invented text). */
function websiteBullets(text = "", maxSentences = 8) {
  const clean = stripHtml(text);
  if (!clean) return [];
  return clean
    .split(/(?<=\.)\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, maxSentences);
}

/** First N sentences from website prose (no invented text). */
function websiteSnippet(text = "", maxSentences = 2) {
  return websiteBullets(text, maxSentences).join(" ");
}

/** Overview prose from a department JSON (tabContent → overview contents). */
function departmentOverview(relJson = "", maxSentences = 2) {
  const data = readJson(relJson);
  if (!data) return "";
  const blocks = data.tabContent || data.content || [];
  for (const tab of blocks) {
    for (const item of tab?.items || []) {
      if (item?.contents) return websiteSnippet(item.contents, maxSentences);
    }
  }
  return websiteSnippet(data.bannerCon || "", maxSentences);
}

/** Known academic departments → JSON + page URL (specific aliases first). */
const DEPARTMENT_CATALOG = [
  {
    title: "Department of Computer Science and Engineering",
    file: "JSON/ACADEMIC/Engineering/dept_of_compsci_eng.json",
    url: "/kahe/academics/engineering/computer-science-engineering",
    patterns: [
      /\bcse\b/,
      /computer science and engineering/,
      /computer science engineering/,
      /compsci/,
      /b\.?\s*e\.?\s*cse/,
      /b\.?\s*tech\.?\s*cse/,
    ],
  },
  {
    title: "Department of Electronics and Communication Engineering",
    file: "JSON/ACADEMIC/Engineering/dept_of_electronics_communication_eng.json",
    url: "/kahe/academics/engineering/electronics-communication-engineering",
    patterns: [/\bece\b/, /electronics and communication/, /electronics communication/],
  },
  {
    title: "Department of Electrical and Electronics Engineering",
    file: "JSON/ACADEMIC/Engineering/dept_of_electrical_electronics_eng.json",
    url: "/kahe/academics/engineering/electrical-electronics-engineering",
    patterns: [/\beee\b/, /electrical and electronics/, /electrical electronics/],
  },
  {
    title: "Department of Mechanical Engineering",
    file: "JSON/ACADEMIC/Engineering/dept_of_mech.json",
    url: "/kahe/academics/engineering/mechanical-sciences-engineering",
    patterns: [/\bmech\b/, /mechanical engineering/, /mechanical sciences/],
  },
  {
    title: "Department of Civil Engineering",
    file: "JSON/ACADEMIC/Engineering/dept_of_civil_eng.json",
    url: "/kahe/academics/engineering/civil-engineering",
    patterns: [/\bcivil\b/, /civil engineering/],
  },
  {
    title: "Department of Artificial Intelligence and Data Science",
    file: "JSON/ACADEMIC/Engineering/dept_of_artificial_eng.json",
    url: "/kahe/academics/engineering/department-of-artificial-intelligence-and-data-science",
    patterns: [
      /\bai\s*&?\s*ds\b/,
      /\baids\b/,
      /artificial intelligence and data science/,
      /artificial intelligence/,
    ],
  },
  {
    title: "Department of Cyber Security",
    file: "JSON/ACADEMIC/Engineering/dept_of_cyber_security.json",
    url: "/kahe/academics/engineering/department-of-cyber-security",
    patterns: [/cyber\s*security/, /\bcs\b.*eng/],
  },
  {
    title: "Department of Biomedical Engineering",
    file: "JSON/ACADEMIC/Engineering/dept_of_biomedical_eng.json",
    url: "/kahe/academics/engineering/department-of-biomedical-engineering",
    patterns: [/biomedical/],
  },
  {
    title: "Department of Chemical Engineering",
    file: "JSON/ACADEMIC/Engineering/dept_of_chemical_eng.json",
    url: "/kahe/academics/engineering/department-of-chemical-engineering",
    patterns: [/chemical engineering/, /\bchem(?:ical)?\s*eng/],
  },
  {
    title: "Department of Food Technology",
    file: "JSON/ACADEMIC/Engineering/dept_of_food_tech.json",
    url: "/kahe/academics/engineering/department-of-food-technology",
    patterns: [/food tech/],
  },
  {
    title: "Department of Biotechnology (Engineering)",
    file: "JSON/ACADEMIC/Engineering/dept_of_biotech_eng.json",
    url: "/kahe/academics/engineering/biotechnology",
    patterns: [/biotech(?:nology)?.*eng|eng.*biotech/],
  },
  {
    title: "Department of Management",
    file: "JSON/ACADEMIC/Arts/dept_of_management.json",
    url: "/kahe/academics/arts-science-and-humanities/department-of-management",
    patterns: [/\bmanagement\b/, /\bmba\b.*dept|dept.*\bmba\b/],
  },
  {
    title: "Department of Computer Science",
    file: "JSON/ACADEMIC/Arts/dept_of_cs.json",
    url: "/kahe/academics/arts-science-and-humanities/department-of-computer-science",
    patterns: [/department of computer science(?!\s+and\s+engineering)/, /\bcs\b.*arts/],
  },
  {
    title: "Department of Computer Application",
    file: "JSON/ACADEMIC/Arts/dept_of_ca.json",
    url: "/kahe/academics/arts-science-and-humanities/department-of-computer-application",
    patterns: [/\bca\b.*dept|computer application|\bmca\b.*dept/],
  },
  {
    title: "Department of Information Technology",
    file: "JSON/ACADEMIC/Arts/dept_of_it.json",
    url: "/kahe/academics/arts-science-and-humanities/department-of-information-technology",
    patterns: [/\bit\b.*dept|information technology/],
  },
];

function resolveDepartment(query = "") {
  const q = String(query || "").toLowerCase();
  if (!q.trim()) return null;
  for (const dept of DEPARTMENT_CATALOG) {
    if (dept.patterns.some((re) => re.test(q))) return dept;
  }
  return null;
}

function departmentFacultyList(relJson = "") {
  const data = readJson(relJson);
  if (!data) return { description: "", faculty: [], programmes: [] };
  const facultyTab = (data.tabContent || []).find((t) =>
    /faculty/i.test(t.tab || "")
  );
  const programmeTab = (data.tabContent || []).find((t) =>
    /programme/i.test(t.tab || "")
  );
  const programmes = (programmeTab?.programmes?.content || []).map((p) => ({
    key: String(p.key || "").toLowerCase(),
    title: stripHtml(p.title || ""),
    items: (p.items || []).map((i) => stripHtml(i)).filter(Boolean),
  }));
  return {
    description: websiteSnippet(facultyTab?.basic?.description || "", 2),
    faculty: (facultyTab?.faculty || [])
      .map((f) => ({
        name: stripHtml(f.name || ""),
        designation: stripHtml(f.designation || ""),
      }))
      .filter((f) => f.name),
    programmes,
  };
}

/** BE / ME / Ph.D focus from the user question. */
function programmeLevelFromQuery(query = "") {
  const q = String(query || "").toLowerCase();
  if (/\bph\.?d\b|research/.test(q)) return "res";
  if (/\bm\.?\s*e\b|\bmtech\b|\bm\.?\s*tech\b|post\s*graduate|\bpg\b/.test(q))
    return "pg";
  if (
    /\bb\.?\s*e\b|\bbtech\b|\bb\.?\s*tech\b|under\s*graduate|\bug\b/.test(q)
  ) {
    return "ug";
  }
  return "";
}

function facultyAnswerForQuery(query = "") {
  const dept = resolveDepartment(query);
  if (!dept) {
    return {
      answer: hubContentAnswer("Faculty", [
        {
          title: "Faculty of Engineering",
          url: "/kahe/academics/engineering",
          text: megaMenuDesc("/kahe/academics/engineering"),
        },
        {
          title: "Arts, Science and Humanities",
          url: "/kahe/academics/arts-science-and-humanities",
          text: megaMenuDesc("/kahe/academics/arts-science-and-humanities"),
        },
      ]),
    };
  }

  const { faculty, programmes } = departmentFacultyList(dept.file);
  const level = programmeLevelFromQuery(query);
  const matchedProg =
    programmes.find((p) => p.key === level) ||
    (level === "ug"
      ? programmes.find((p) => /under|ug/i.test(p.title))
      : null) ||
    (level === "pg"
      ? programmes.find((p) => /post|pg/i.test(p.title))
      : null) ||
    (level === "res"
      ? programmes.find((p) => /research|ph\.?d/i.test(p.title))
      : null);

  const programmeLabel = matchedProg?.items?.[0] || "";
  const levelTitle =
    level === "ug"
      ? "B.E / B.Tech faculty"
      : level === "pg"
        ? "M.E / M.Tech faculty"
        : level === "res"
          ? "Research / Ph.D faculty"
          : "Faculty";

  const lines = [
    `**${dept.title} — ${levelTitle}**`,
    "",
  ];

  if (programmeLabel) {
    lines.push(`• **Programme:** ${programmeLabel}`);
    lines.push("");
  } else if (programmes.length) {
    for (const p of programmes) {
      for (const item of p.items) lines.push(`• **Programme:** ${item}`);
    }
    lines.push("");
  }

  lines.push(
    level === "pg"
      ? "Faculty teaching the postgraduate (M.E) programmes in this department:"
      : level === "ug"
        ? "Faculty teaching the undergraduate (B.E / B.Tech) programmes in this department:"
        : level === "res"
          ? "Faculty associated with research / Ph.D programmes in this department:"
          : "Faculty members of this department:"
  );
  lines.push("");

  for (const f of faculty) {
    lines.push(
      f.designation ? `• **${f.name}** — ${f.designation}` : `• **${f.name}**`
    );
  }
  lines.push("");
  lines.push(
    contentBullet(
      level === "pg"
        ? "M.E programme and faculty profiles"
        : level === "ug"
          ? "B.E programme and faculty profiles"
          : `Faculty profiles on the ${dept.title} page`,
      dept.title,
      dept.url
    )
  );
  return { answer: lines.join("\n").replace(/\n{3,}/g, "\n\n").trim(), dept };
}

function engineeringAdmissionsCards() {
  return [
    {
      type: "mobile",
      label: "Engineering Admissions",
      value: "9384049306\n9384049309\n9150041886",
    },
  ];
}

function artsAdmissionsCards() {
  return [
    {
      type: "mobile",
      label: "Arts & Management Admissions",
      value: "9384049305\n9384049307",
    },
  ];
}

function ugEngineeringList() {
  const data = readJson("JSON/Admission/UGProgramme.json");
  const tab = data?.UgProgramme?.content?.find((t) =>
    /engineering/i.test(t.tabTi || "")
  );
  return (tab?.items || []).map((i) => stripHtml(i.content)).filter(Boolean);
}

function ugArtsList() {
  const data = readJson("JSON/Admission/UGProgramme.json");
  const tab = data?.UgProgramme?.content?.find((t) =>
    /arts/i.test(t.tabTi || "")
  );
  return (tab?.items1 || []).map((i) => stripHtml(i.content)).filter(Boolean);
}

function pgList() {
  const data = readJson("JSON/Admission/PGProgramme.json");
  const out = [];
  for (const tab of data?.PgProgramme?.content || []) {
    for (const item of [...(tab.items1 || []), ...(tab.items || [])]) {
      const name = stripHtml(item.content || "");
      if (name) out.push(name);
    }
  }
  return out;
}

function admissionPro() {
  return readJson("JSON/Admission/admissionPro.json") || {};
}

function howToApplyFromWebsite() {
  const data = readJson("JSON/Admission/how-to-apply.json");
  const blocks = data?.HowToApply?.content || [];
  const lines = [];
  const phones = [];
  const emails = [];

  for (const block of blocks) {
    if (block.title === "Call Admissions Team") {
      for (const l of block.links || []) {
        const n = String(l.text || "").trim();
        if (n) phones.push(n);
      }
      // Phone numbers are shown in the contact card below (no empty bullet)
      continue;
    }

    if (
      block.content &&
      /download|application|mail the filled/i.test(
        `${block.title || ""} ${block.content || ""}`
      )
    ) {
      lines.push(
        `• **Application form:** ${stripHtml(block.content)} — ${mdLink(
          "Downloads",
          "/kahe/admissions/downloads"
        )}`
      );
      continue;
    }

    if (
      block.subtitle === "The Registrar" ||
      /contact information/i.test(block.title || "")
    ) {
      const address = stripHtml(block.content || "");
      if (address) {
        lines.push(`• **Submit to The Registrar:** ${address}`);
      }
      for (const l of block.links || []) {
        if (/^tel:/i.test(l.url || "") && l.text) phones.push(String(l.text).trim());
        if (/@/.test(`${l.text || ""}${l.url || ""}`) && l.text) {
          emails.push(String(l.text).trim());
        }
      }
    }
  }

  // Keep page links inside the content sentence (not separate Open→ cards)
  lines.push(
    `• Full steps: ${mdLink(
      "How to Apply",
      "/kahe/admissions/admission-details/how-to-apply"
    )} and ${mdLink("Admissions", "/kahe/admissions")}`
  );

  const uniquePhones = [...new Set(phones.filter(Boolean))];
  const uniqueEmails = [...new Set(emails.filter(Boolean))];
  const cards = [];
  if (uniquePhones.length) {
    cards.push({
      type: "mobile",
      label: "Admissions phone",
      value: uniquePhones.join("\n"),
    });
  }
  for (const email of uniqueEmails) {
    cards.push({
      type: "email",
      label: /registrar/i.test(email) ? "Registrar email" : "Info email",
      value: email,
    });
  }

  return {
    answer: `**How to Apply**\n\n${lines.join("\n")}`,
    infoCards: cards,
  };
}

function busRoutes(limit = 8) {
  const data = readJson("JSON/bus_shedule.json");
  const rows = data?.examiNotify?.content?.[0]?.data || [];
  return rows.slice(0, limit).map((r) => {
    const route = r.col2?.text || "";
    const time = r.col3?.text || "";
    const stages = r.col4?.text || "";
    return `• ${route} (${time}) — ${stages}`;
  });
}

function buildAnswer(query, facts) {
  const intent = detectIntent(query);
  const suggestionsByIntent = {
    support: [
      "Admissions contact",
      "How to apply",
      "College location",
      "Admissions process",
    ],
    for_students: [
      "How to apply",
      "Exam notifications",
      "Hostel facilities",
      "Bus schedule",
      "International Affairs",
      "Anti-ragging policy",
    ],
    for_parents: [
      "About KAHE",
      "How to apply",
      "Hostel facilities",
      "Fee refund policy",
      "Admissions contact",
    ],
    campus_hub: [
      "Hostel facilities",
      "Bus schedule",
      "Library",
      "College location",
      "Campus life",
    ],
    fees_hub: [
      "Scholarship information",
      "Fee refund policy",
      "International Affairs",
      "How to apply",
      "Admissions contact",
    ],
    scholarship: [
      "How to apply",
      "Admissions contact",
      "Hostel facilities",
      "List of courses",
    ],
    fee_refund: [
      "How to apply",
      "Admissions contact",
      "Hostel facilities",
      "List of courses",
    ],
    mba: [
      "MBA eligibility",
      "How to apply for MBA",
      "PG programmes",
      "Placement details",
    ],
    mba_eligibility: [
      "How to apply for MBA",
      "PG programmes",
      "Placement details",
      "Admissions contact",
    ],
    mba_apply: [
      "MBA eligibility",
      "PG programmes",
      "Hostel facilities",
      "Admissions contact",
    ],
    btech: [
      "How to apply",
      "Hostel facilities",
      "Placement details",
      "Admissions contact",
    ],
    btech_eligibility: [
      "How to apply",
      "Hostel facilities",
      "Placement details",
      "Admissions contact",
    ],
    lateral_entry: [
      "How to apply",
      "B.Tech eligibility",
      "Admissions contact",
      "Hostel facilities",
    ],
    documents: [
      "How to apply",
      "B.Tech eligibility",
      "MBA eligibility",
      "Admissions contact",
    ],
    hostel: [
      "Bus schedule",
      "Admissions process",
      "Admissions contact",
      "How to apply",
    ],
    placement: [
      "How to apply",
      "Hostel facilities",
      "Admissions contact",
      "List of courses",
    ],
    fees: [
      "Scholarship information",
      "Fee refund policy",
      "How to apply",
      "Admissions contact",
    ],
    courses: [
      "UG programmes",
      "PG programmes",
      "Research",
      "B.Tech eligibility",
      "MBA eligibility",
    ],
    about: [
      "College location",
      "Admissions contact",
      "Campus & Facilities",
      "How to apply",
    ],
    research: [
      "PG programmes",
      "International Affairs",
      "Library",
      "Admissions contact",
    ],
    international: [
      "Scholarship information",
      "How to apply",
      "Hostel facilities",
      "Admissions contact",
    ],
    library: [
      "Courses & Academics",
      "Research",
      "Hostel facilities",
      "Campus life",
    ],
    ug_programmes: [
      "PG programmes",
      "How to apply",
      "B.Tech eligibility",
      "Admissions contact",
    ],
    pg_programmes: [
      "MBA eligibility",
      "How to apply for MBA",
      "UG programmes",
      "Admissions contact",
    ],
    research_programmes: [
      "How to apply",
      "PG programmes",
      "Admissions contact",
      "Hostel facilities",
    ],
    location: [
      "Admissions contact",
      "How to apply",
      "Bus schedule",
      "Hostel facilities",
    ],
    contact: [
      "College location",
      "How to apply",
      "List of courses",
      "Placement details",
    ],
    campus: [
      "Hostel facilities",
      "Bus schedule",
      "How to apply",
      "Admissions contact",
    ],
    department_faculty: [
      "How to apply",
      "Placement details",
      "Admissions contact",
      "Hostel facilities",
    ],
    default: [
      "For Students",
      "For Parents",
      "Courses & Academics",
      "Placement & Career",
      "Campus & Facilities",
      "Fees & Scholarships",
    ],
  };

  let answer = "";
  let showEnquiry = false;
  let related = [];
  let infoCards = [];

  switch (intent) {
    case "support": {
      answer = hubContentAnswer("Support", [
        {
          title: "Admissions",
          url: "/kahe/admissions",
          text: megaMenuDesc("/kahe/admissions"),
        },
        {
          title: "How to Apply",
          url: "/kahe/admissions/admission-details/how-to-apply",
          text: megaMenuDesc("/kahe/admissions/admission-details/how-to-apply"),
        },
        {
          title: "About Us",
          url: "/kahe/about-us",
          text: megaMenuDesc("/kahe/about-us"),
        },
      ]);
      showEnquiry = true;
      infoCards = [
        ...engineeringAdmissionsCards(),
        ...artsAdmissionsCards(),
        ...cardsFromCollegeFacts(facts, { mode: "contact" }).filter(
          (c) => c.type === "email" || c.type === "phone"
        ),
      ];
      related = [];
      break;
    }
    case "for_students": {
      const student = readJson("JSON/student.json");
      const how = readJson("JSON/Admission/how-to-apply.json");
      const hostel = readJson("JSON/campus/hostel.json");
      const bus = readJson("JSON/bus_shedule.json");
      const exam = readJson("JSON/Examination/ExamNotification.json");
      const applyText = stripHtml(
        (how?.HowToApply?.content || []).find((b) =>
          /download|application|mail the filled/i.test(
            `${b.title || ""} ${b.content || ""}`
          )
        )?.content || ""
      );
      const studentServices = [
        student?.student_att?.title,
        student?.internal_mark?.title,
        "Student grievance options",
      ]
        .filter(Boolean)
        .join(", ");
      answer = hubContentAnswer("For Students", [
        {
          title: "Students",
          url: "/kahe/students",
          text: studentServices
            ? `Student services: ${studentServices}`
            : "Student services and portal options",
        },
        {
          title: "How to Apply",
          url: "/kahe/admissions/admission-details/how-to-apply",
          text: applyText || "Application steps and admissions guidance",
        },
        {
          title: "Examinations",
          url: "/kahe/examinations",
          text:
            stripHtml(exam?.bannerCon?.bannerCon || "") ||
            "Exam notifications, CIA and ESE information",
        },
        {
          title: "Hostel",
          url: "/kahe/campus-life/hostel",
          text:
            stripHtml(hostel?.bannerCon?.bannerCon || "") ||
            "Boys Hostel and Girls Hostel facilities",
        },
        {
          title: "Bus Schedule",
          url: "/kahe/bus-schedule",
          text:
            stripHtml(bus?.examiNotify?.title1 || "") ||
            "Transport facilities available for staff and students",
        },
      ]);
      related = [];
      break;
    }
    case "for_parents": {
      const how = readJson("JSON/Admission/how-to-apply.json");
      const hostel = readJson("JSON/campus/hostel.json");
      const scholarship = readJson("JSON/scholarship.json");
      const applyText = stripHtml(
        (how?.HowToApply?.content || []).find((b) =>
          /download|application|mail the filled/i.test(
            `${b.title || ""} ${b.content || ""}`
          )
        )?.content || ""
      );
      answer = hubContentAnswer("For Parents", [
        {
          title: "Admissions",
          url: "/kahe/admissions",
          text: "Admissions overview and programme pathways",
        },
        {
          title: "How to Apply",
          url: "/kahe/admissions/admission-details/how-to-apply",
          text: applyText || "Application steps and admissions guidance",
        },
        {
          title: "Hostel",
          url: "/kahe/campus-life/hostel",
          text:
            stripHtml(hostel?.bannerCon?.bannerCon || "") ||
            "Safe and comfortable residential facilities",
        },
        {
          title: "Scholarship",
          url: "/kahe/scholarship",
          text: websiteSnippet(scholarship?.student_att?.description || "", 1),
        },
        {
          title: "Fee refund policy",
          url: FEE_REFUND_PDF,
          text: "Clear and fair fee refund procedures for students",
        },
      ]);
      related = [];
      break;
    }
    case "campus_hub": {
      const campus = readJson("JSON/campus/campusLife.json");
      const hostel = readJson("JSON/campus/hostel.json");
      const bus = readJson("JSON/bus_shedule.json");
      const sports = readJson("JSON/campus/sports.json");
      const health = readJson("JSON/campus/healthFacilites.json");
      answer = hubContentAnswer("Campus & Facilities", [
        {
          title: "Campus Life",
          url: "/kahe/campus-life",
          text:
            websiteSnippet(campus?.overview?.content?.[0]?.content || "", 1) ||
            stripHtml(campus?.bannerCon?.bannerCon || ""),
        },
        {
          title: "Hostel",
          url: "/kahe/campus-life/hostel",
          text:
            stripHtml(hostel?.bannerCon?.bannerCon || "") ||
            "Boys Hostel and Girls Hostel facilities",
        },
        {
          title: "Bus Schedule",
          url: "/kahe/bus-schedule",
          text:
            stripHtml(bus?.examiNotify?.title1 || "") ||
            "Transport facilities available for staff and students",
        },
        {
          title: "Sports",
          url: "/kahe/campus-life/sports",
          text:
            stripHtml(sports?.bannerCon?.bannerCon || "") ||
            websiteSnippet(sports?.overview?.content?.[0]?.content || "", 1),
        },
        {
          title: "Health Facilities",
          url: "/kahe/campus-life/health-facilities",
          text:
            stripHtml(health?.bannerCon?.bannerCon || "") ||
            "On-campus medical facilities for a healthy campus community",
        },
        {
          title: "NCC / NSS / YRC",
          url: "/kahe/campus-life/yugadya-swachh-bharat-ncc-nss",
          text: "Student bodies: NCC, NSS and Youth Red Cross",
        },
      ]);
      related = [];
      break;
    }
    case "fees_hub": {
      const scholarship = readJson("JSON/scholarship.json");
      const scholarshipDesc = websiteSnippet(
        scholarship?.student_att?.description || "",
        1
      );
      answer = hubContentAnswer("Fees & Scholarships", [
        {
          title: "Admissions",
          url: "/kahe/admissions",
          text: megaMenuDesc("/kahe/admissions"),
        },
        {
          title: "Scholarship",
          url: "/kahe/scholarship",
          text:
            scholarshipDesc ||
            megaMenuDesc("/kahe/scholarship") ||
            "Government and KAHE scholarship support for eligible students",
        },
        {
          title: "Fee refund policy",
          url: FEE_REFUND_PDF,
          text:
            megaMenuDesc("/kahe/admissions/fee-refund-policy") ||
            "Clear and fair fee refund procedures for students",
        },
      ]);
      showEnquiry = false;
      related = [];
      break;
    }
    case "mba_eligibility": {
      const overview = departmentOverview(
        "JSON/ACADEMIC/Arts/dept_of_management.json",
        2
      );
      const admitDesc = websiteSnippet(
        admissionPro()?.programmes?.desc || "",
        2
      );
      const mgmt = readJson("JSON/ACADEMIC/Arts/dept_of_management.json");
      const intake =
        mgmt?.tabContent
          ?.find((t) => /programme/i.test(t.tab || ""))
          ?.programmes?.content?.find((p) => /post graduate/i.test(p.title || ""))
          ?.items?.[0] || "MBA (Strength: 120)";
      const fascmPg =
        admissionPro()?.programmes?.content?.find((c) =>
          /fascm.*pg|pg.*regulation/i.test(c.title || "")
        ) || null;
      answer = hubContentAnswer("MBA eligibility", [
        {
          title: "Department of Management",
          url: "/kahe/academics/arts-science-and-humanities/department-of-management",
          text:
            "MBA programme with 120 seats and specialisations in Finance, Marketing, Human Resources, MIS and Operations Management.",
        },
        {
          title: "Admission Procedure",
          url: "/kahe/admissions/admission-details/admission-procedure",
          text: admitDesc,
        },
        ...(fascmPg?.url
          ? [
              {
                title: fascmPg.title || "FASCM PG Regulations",
                url: fascmPg.url,
                text: "PG regulations for Arts, Science, Commerce and Management programmes",
              },
            ]
          : []),
        {
          title: "PG Programmes",
          url: "/kahe/admissions/admission-details/pg-programs",
          text:
            megaMenuDesc("/kahe/admissions/admission-details/pg-programs") ||
            `KAHE offers ${intake} under Faculty of Arts, Science, Commerce and Management.`,
        },
      ]);
      infoCards = artsAdmissionsCards();
      related = [];
      showEnquiry = true;
      break;
    }
    case "mba_apply": {
      const how = howToApplyFromWebsite();
      const mbaForm =
        "https://kahedu.edu.in/n/wp-content/uploads/2023/07/APPLICATION-FORM-FOR-MBA-MCA-M.Sc_.-M.Com_..pdf";
      const howBody = String(how.answer || "")
        .replace(/^\*\*[^*]+\*\*\s*/m, "")
        .trim();
      answer = [
        "**How to apply for MBA**",
        "",
        contentBullet(
          "Download the application form for MBA / MCA / M.Sc. / M.Com., fill it with testimonials, and submit for admission",
          "Application form for MBA / MCA / M.Sc. / M.Com.",
          mbaForm
        ),
        howBody,
      ]
        .filter(Boolean)
        .join("\n");
      infoCards = how.infoCards?.length ? how.infoCards : artsAdmissionsCards();
      related = [];
      break;
    }
    case "mba": {
      const overview = departmentOverview(
        "JSON/ACADEMIC/Arts/dept_of_management.json",
        2
      );
      const admitDesc = websiteSnippet(
        admissionPro()?.programmes?.desc || "",
        2
      );
      answer = hubContentAnswer("MBA", [
        {
          title: "Department of Management",
          url: "/kahe/academics/arts-science-and-humanities/department-of-management",
          text: overview,
        },
        {
          title: "Admission Procedure",
          url: "/kahe/admissions/admission-details/admission-procedure",
          text: admitDesc,
        },
        {
          title: "PG Programmes",
          url: "/kahe/admissions/admission-details/pg-programs",
          text:
            megaMenuDesc("/kahe/admissions/admission-details/pg-programs") ||
            "Full list of PG programmes",
        },
      ]);
      infoCards = artsAdmissionsCards();
      related = [];
      break;
    }
    case "department_faculty": {
      const built = facultyAnswerForQuery(query);
      answer = built.answer;
      related = [];
      break;
    }
    case "btech_eligibility": {
      const eng = admissionPro()?.Engineering;
      const list = ugEngineeringList();
      const desc = websiteSnippet(eng?.desc || "", 2);
      const reg = eng?.content?.find((c) => /regulation|foe/i.test(c.title || ""));
      answer = hubContentAnswer("B.Tech eligibility", [
        {
          title: "Admission Procedure",
          url: "/kahe/admissions/admission-details/admission-procedure",
          text: desc,
        },
        {
          title: "UG Programmes",
          url: "/kahe/admissions/admission-details/ug-programs",
          text:
            list.length > 0
              ? list.slice(0, 5).join(", ")
              : megaMenuDesc("/kahe/admissions/admission-details/ug-programs"),
        },
        ...(reg?.url
          ? [
              {
                title: reg.title || "Engineering Regulations",
                url: reg.url,
                text: "Faculty of Engineering regulations",
              },
            ]
          : []),
        {
          title: "Faculty of Engineering",
          url: "/kahe/academics/engineering",
          text: megaMenuDesc("/kahe/academics/engineering"),
        },
      ]);
      infoCards = engineeringAdmissionsCards();
      related = [];
      showEnquiry = true;
      break;
    }
    case "mca": {
      const admitDesc = websiteSnippet(
        admissionPro()?.programmes?.desc || "",
        2
      );
      const form =
        "https://kahedu.edu.in/n/wp-content/uploads/2023/07/APPLICATION-FORM-FOR-MBA-MCA-M.Sc_.-M.Com_..pdf";
      answer = hubContentAnswer("MCA", [
        {
          title: "PG Programmes",
          url: "/kahe/admissions/admission-details/pg-programs",
          text:
            megaMenuDesc("/kahe/admissions/admission-details/pg-programs") ||
            admitDesc,
        },
        {
          title: "Admission Procedure",
          url: "/kahe/admissions/admission-details/admission-procedure",
          text: admitDesc,
        },
        {
          title: "Application form for MBA / MCA / M.Sc. / M.Com.",
          url: form,
          text: "Download the application form for MCA and related PG programmes",
        },
        {
          title: "How to Apply",
          url: "/kahe/admissions/admission-details/how-to-apply",
          text: megaMenuDesc("/kahe/admissions/admission-details/how-to-apply"),
        },
      ]);
      infoCards = artsAdmissionsCards();
      related = [];
      showEnquiry = true;
      break;
    }
    case "bba": {
      const overview = departmentOverview(
        "JSON/ACADEMIC/Arts/dept_of_management.json",
        2
      );
      const admitDesc = websiteSnippet(
        admissionPro()?.programmes?.desc || "",
        2
      );
      answer = hubContentAnswer("BBA", [
        {
          title: "Department of Management",
          url: "/kahe/academics/arts-science-and-humanities/department-of-management",
          text: overview,
        },
        {
          title: "UG Programmes",
          url: "/kahe/admissions/admission-details/ug-programs",
          text:
            megaMenuDesc("/kahe/admissions/admission-details/ug-programs") ||
            admitDesc,
        },
        {
          title: "How to Apply",
          url: "/kahe/admissions/admission-details/how-to-apply",
          text: megaMenuDesc("/kahe/admissions/admission-details/how-to-apply"),
        },
      ]);
      related = [];
      break;
    }
    case "btech": {
      const eng = admissionPro()?.Engineering;
      const list = ugEngineeringList();
      const desc = websiteSnippet(eng?.desc || "", 2);
      const items = [
        {
          title: "Admission Procedure",
          url: "/kahe/admissions/admission-details/admission-procedure",
          text: desc,
        },
        {
          title: "UG Programmes",
          url: "/kahe/admissions/admission-details/ug-programs",
          text:
            megaMenuDesc("/kahe/admissions/admission-details/ug-programs") ||
            (list.length ? list.slice(0, 4).join(", ") : "Engineering UG programmes"),
        },
        {
          title: "Faculty of Engineering",
          url: "/kahe/academics/engineering",
          text: megaMenuDesc("/kahe/academics/engineering"),
        },
        {
          title: "How to Apply",
          url: "/kahe/admissions/admission-details/how-to-apply",
          text: megaMenuDesc("/kahe/admissions/admission-details/how-to-apply"),
        },
      ];
      answer = hubContentAnswer("B.E / B.Tech", items);
      if (list.length) {
        answer +=
          "\n\n**Programmes**\n\n" +
          list.map((p) => `• ${p}`).join("\n");
      }
      infoCards = engineeringAdmissionsCards();
      related = [];
      showEnquiry = /cutoff|percentage|marks required/i.test(query);
      break;
    }
    case "architecture": {
      const desc = websiteSnippet(admissionPro()?.architecture?.desc || "", 2);
      answer = hubContentAnswer("Architecture", [
        {
          title: "Admission Procedure",
          url: "/kahe/admissions/admission-details/admission-procedure",
          text: desc,
        },
        {
          title: "Faculty of Architecture",
          url: "/kahe/academics/architecture",
          text: megaMenuDesc("/kahe/academics/architecture"),
        },
        {
          title: "How to Apply",
          url: "/kahe/admissions/admission-details/how-to-apply",
          text: megaMenuDesc("/kahe/admissions/admission-details/how-to-apply"),
        },
      ]);
      related = [];
      break;
    }
    case "pharmacy": {
      const desc = websiteSnippet(admissionPro()?.pharmacy?.desc || "", 2);
      answer = hubContentAnswer("Pharmacy", [
        {
          title: "Faculty of Pharmacy",
          url: "/kahe/academics/pharmacy",
          text: megaMenuDesc("/kahe/academics/pharmacy") || desc,
        },
        {
          title: "PG Programmes",
          url: "/kahe/admissions/admission-details/pg-programs",
          text: megaMenuDesc("/kahe/admissions/admission-details/pg-programs"),
        },
        {
          title: "How to Apply",
          url: "/kahe/admissions/admission-details/how-to-apply",
          text: megaMenuDesc("/kahe/admissions/admission-details/how-to-apply"),
        },
      ]);
      related = [];
      break;
    }
    case "anti_ragging": {
      const antiRaggingPdf =
        "https://kahedu.edu.in/n/wp-content/uploads/2024/11/Anti-Ragging-Committee.pdf";
      answer = hubContentAnswer("Anti-Ragging", [
        {
          title: "Anti-Ragging Committee",
          url: antiRaggingPdf,
          text: "Official Anti-Ragging Committee document",
        },
        {
          title: "Statutory Committees",
          url: "/kahe/statutory-committees",
          text: megaMenuDesc("/kahe/statutory-committees"),
        },
        {
          title: "Students",
          url: "/kahe/students",
          text: megaMenuDesc("/kahe/students") || "Student services and portal options",
        },
      ]);
      related = [];
      break;
    }
    case "documents": {
      const eng = websiteSnippet(admissionPro()?.Engineering?.desc || "", 1);
      const arts = websiteSnippet(admissionPro()?.programmes?.desc || "", 1);
      const arch = websiteSnippet(admissionPro()?.architecture?.desc || "", 1);
      answer = "**Admission documents**\n\n";
      if (arts) answer += `• **Arts / Science / Management / Pharmacy:** ${arts}\n`;
      if (eng) answer += `• **Engineering:** ${eng}\n`;
      if (arch) answer += `• **Architecture:** ${arch}\n`;
      answer +=
        `\n• ${mdLink("Admission Procedure", "/kahe/admissions/admission-details/admission-procedure")}\n` +
        `• ${mdLink("How to Apply", "/kahe/admissions/admission-details/how-to-apply")}\n` +
        `• ${mdLink("Downloads", "/kahe/admissions/downloads")}`;
      showEnquiry = true;
      related = [];
      break;
    }
    case "greeting": {
      answer =
        "Hi, welcome to Karpagam Academy of Higher Education (KAHE)! I'm happy to help.\n\n" +
        "I can guide you on admissions, courses, fees and scholarships, hostel and campus life, placements, and exams.\n\n" +
        "**What would you like to know?** Pick a topic below or type your question.";
      related = [];
      break;
    }
    case "thanks": {
      answer =
        "You're welcome! I'm glad I could help.\n\n" +
        "Is there anything else you'd like to know about KAHE? You can also call Admissions at +91 422 2980011 – 14 for personal guidance.";
      related = [];
      break;
    }
    case "bye": {
      answer =
        "Thank you for chatting with KAHE! Feel free to come back anytime.\n\n" +
        "For anything urgent, call Admissions at +91 422 2980011 – 14 or email admissions@kahedu.edu.in.";
      related = [];
      break;
    }
    case "feedback": {
      answer =
        "Sorry about that, I'll try to be clearer.\n\n" +
        "Just type a short question and I'll pick the right information for you. For example:\n\n" +
        "• UG courses list\n" +
        "• How to apply\n" +
        "• Hostel facilities\n" +
        "• Scholarship information\n" +
        "• Placement details\n\n" +
        "Or call our Admissions team at +91 422 2980011 – 14 or email admissions@kahedu.edu.in.";
      showEnquiry = false;
      related = [];
      break;
    }
    case "capabilities": {
      answer =
        "I can help you with KAHE information. Just type your question, or try one of these topics:\n\n" +
        "**Admissions & courses**\n\n" +
        `• Application steps and eligibility — ${mdLink("How to Apply", "/kahe/admissions/admission-details/how-to-apply")}\n` +
        `• Undergraduate programmes — ${mdLink("UG Programmes", "/kahe/admissions/admission-details/ug-programs")}\n` +
        `• Postgraduate programmes — ${mdLink("PG Programmes", "/kahe/admissions/admission-details/pg-programs")}\n\n` +
        "**Campus & student life**\n\n" +
        `• Hostel, sports, NCC/NSS and more — ${mdLink("Campus Life", "/kahe/campus-life")}\n\n` +
        "**Careers, fees & exams**\n\n" +
        `• Placements and recruiters — ${mdLink("Placements", "/kahe/placement")}\n` +
        `• Scholarships — ${mdLink("Scholarship", "/kahe/scholarship")}\n` +
        `• Exam notifications — ${mdLink("Exam Notification", "/kahe/examinations/exam-notification/")}`;
      related = [];
      break;
    }
    case "exam_results": {
      answer =
        "For exam notifications, schedules and forms, please visit the Examinations section below.\n\n" +
        "**Examinations**\n\n" +
        `• Latest exam schedules and announcements — ${mdLink("Exam Notification", "/kahe/examinations/exam-notification/")}\n` +
        `• Exam-related forms — ${mdLink("Examination Forms", "/kahe/examinations/forms/")}\n` +
        `• Controller of Examinations office — ${mdLink("Controller of Examinations", "/kahe/administration/controller-of-examinations")}\n\n` +
        "**Personal results or hall tickets**\n\n" +
        "• For your individual results, hall ticket or marksheet, please contact Admissions at +91 422 2980011 – 14 or email admissions@kahedu.edu.in";
      related = [];
      break;
    }
    case "leadership": {
      answer =
        "KAHE is a university, so its top academic and administrative head is the Vice-Chancellor, Prof. Dr. S. Ravi. Here is our leadership team.\n\n" +
        "**Leadership & administration**\n\n" +
        `• Chancellor: Dr. K. Ramasamy — ${mdLink("Chancellor", "/kahe/administration/chancellor")}\n` +
        `• Vice-Chancellor: Prof. Dr. S. Ravi — ${mdLink("Vice-Chancellor", "/kahe/administration/vice-chancellor")}\n` +
        `• Registrar: Prof. Dr. B. V. Pradeep — ${mdLink("Registrar", "/kahe/administration/kahe-registrar")}\n` +
        `• Controller of Examinations: Dr. P. Palanivelu — ${mdLink("Controller of Examinations", "/kahe/administration/controller-of-examinations")}\n` +
        `• Deans of faculties — ${mdLink("Deans", "/kahe/administration/deans")}\n` +
        `• Board of Trustees — ${mdLink("Board of Trustees", "/kahe/administration/board-of-trustees")}\n\n` +
        "**Need to reach the right person?**\n\n" +
        "• Call Admissions at +91 422 2980011 – 14 or email admissions@kahedu.edu.in and we will connect you.";
      related = [];
      break;
    }
    case "human_help": {
      answer =
        "Of course! Our team is happy to speak with you directly.\n\n" +
        "**Contact by department**\n\n" +
        "• Engineering: 9384049306, 9384049309, 9150041886\n" +
        "• Arts & Management: 9384049305, 9384049307\n" +
        "• Architecture: 7373000137, 9384049309\n" +
        "• Pharmacy: 8220333850\n\n" +
        "**General enquiries**\n\n" +
        "• Phone: +91 422 2980011 – 14\n" +
        "• Email: admissions@kahedu.edu.in";
      related = [];
      break;
    }
    case "course_guidance": {
      answer =
        "Choosing a course is a big decision, and it's completely normal to feel unsure. Here's how KAHE can help you narrow it down.\n\n" +
        "**Explore by stream**\n\n" +
        `• Undergraduate degrees across Engineering, Arts & Science, Pharmacy and Architecture — ${mdLink("UG Programmes", "/kahe/admissions/admission-details/ug-programs")}\n` +
        `• Postgraduate options like MBA, MCA and M.Sc — ${mdLink("PG Programmes", "/kahe/admissions/admission-details/pg-programs")}\n` +
        `• Research-focused pathways — ${mdLink("Research Programmes", "/kahe/admissions/admission-details/research-programs")}\n\n` +
        "**Find your fit**\n\n" +
        `• Compare Engineering departments — ${mdLink("Faculty of Engineering", "/kahe/academics/engineering")}\n` +
        `• Explore Arts, Science and Management — ${mdLink("Department of Management", "/kahe/academics/arts-science-and-humanities/department-of-management")}\n\n` +
        "**Talk to a counsellor**\n\n" +
        "• Tell us your interests and marks — our Admissions team will suggest the right course for you\n" +
        "• Call +91 422 2980011 – 14 or email admissions@kahedu.edu.in";
      related = [];
      break;
    }
    case "mous": {
      answer =
        "KAHE maintains active MoUs and collaborations with academic and industry partners to support exchange, research, and project opportunities.\n\n" +
        "**MoUs & Collaborations**\n\n" +
        `• Explore our active partnerships and collaborations — ${mdLink("MoUs", "/kahe/campus-life/mous")}\n` +
        "\n**Need more details?**\n\n" +
        "• Contact Admissions at +91 422 2980011 – 14 or email admissions@kahedu.edu.in";
      related = [];
      break;
    }
    case "live_info": {
      const isHostel = /hostel|room|accommodation/i.test(query);
      answer =
        (isHostel
          ? "Our Admissions team can confirm the current hostel room availability for you.\n\n"
          : "Our Admissions team can confirm the latest seat and availability details for you.\n\n") +
        "**Get the latest details**\n\n" +
        "• Call Admissions at +91 422 2980011 – 14\n" +
        "• Email admissions@kahedu.edu.in with your course and year\n\n" +
        "**Explore KAHE**\n\n" +
        (isHostel
          ? `• Hostel facilities and living spaces — ${mdLink("Hostel", "/kahe/campus-life/hostel")}\n`
          : "") +
        `• Admission steps — ${mdLink("Admission Procedure", "/kahe/admissions/admission-details/admission-procedure")}\n` +
        `• Apply online guidance — ${mdLink("How to Apply", "/kahe/admissions/admission-details/how-to-apply")}`;
      related = [];
      break;
    }
    case "application_status": {
      // Website does not publish an online status tracker — be accurate and positive.
      answer =
        "Our Admissions team can give you the latest update on your application — just share your name, course, and application number when you call or email.\n\n" +
        "**Track your application**\n\n" +
        "• Call Admissions at +91 422 2980011 – 14 for the latest status\n" +
        "• Email admissions@kahedu.edu.in with your application details\n\n" +
        "**Next steps**\n\n" +
        `• Review the full process — ${mdLink("Admission Procedure", "/kahe/admissions/admission-details/admission-procedure")}\n` +
        `• Check the application steps — ${mdLink("How to Apply", "/kahe/admissions/admission-details/how-to-apply")}\n` +
        `• Browse admission details — ${mdLink("Admission Details", "/kahe/admissions/admission-details")}`;
      related = [];
      break;
    }
    case "how_to_apply": {
      const how = howToApplyFromWebsite();
      answer = how.answer;
      infoCards = how.infoCards;
      related = [];
      break;
    }
    case "fee_refund": {
      answer = hubContentAnswer("Fee refund policy", [
        {
          title: "Fee refund policy",
          url: FEE_REFUND_PDF,
          text:
            megaMenuDesc("/kahe/admissions/fee-refund-policy") ||
            "Clear and fair fee refund procedures for students",
        },
        {
          title: "Admissions",
          url: "/kahe/admissions",
          text: megaMenuDesc("/kahe/admissions"),
        },
      ]);
      related = [];
      break;
    }
    case "affordability": {
      answer =
        "Studying at KAHE is supported by several scholarship and support options, so you can plan your studies with confidence.\n\n" +
        "**Scholarship support**\n\n" +
        `• SC/ST students (UG & PG) are supported in getting government scholarships from the Government of India and Tamil Nadu — ${mdLink("Scholarship", "/kahe/scholarship")}\n` +
        `• Merit-based Bon Voyage Scholarship for international exposure — ${mdLink("Bon Voyage Scholarship", "/kahe/office-of-international-affairs/bon-voyage-scholarship")}\n` +
        "• Post matric scholarship details — [Post matric scholarship](https://kahedu.edu.in/n/wp-content/uploads/2020/01/Post-matric-scholarship.pdf) (PDF)\n" +
        "• Higher Education Special Scholarship — [Higher Education Special Scholarship](https://kahedu.edu.in/n/wp-content/uploads/2020/01/Higher-Education-Special-Scholarship.pdf) (PDF)\n\n" +
        "**Fees & refunds**\n\n" +
        `• Fee refund policy — [Fee refund policy](${FEE_REFUND_PDF}) (PDF)\n\n` +
        "**Get your exact fee details**\n\n" +
        `• Admissions team: +91 422 2980011 – 14 or admissions@kahedu.edu.in\n` +
        `• Full admission information — ${mdLink("Admissions", "/kahe/admissions")}`;
      showEnquiry = false;
      infoCards = [
        ...engineeringAdmissionsCards(),
        ...artsAdmissionsCards(),
      ];
      related = [];
      break;
    }
    case "fees": {
      answer =
        "Fee details vary by programme and semester — our Admissions team will be happy to share the latest fee structure for your chosen course.\n\n" +
        "**Get exact fee details**\n\n" +
        "• Call Admissions: +91 422 2980011 – 14\n" +
        "• Email: admissions@kahedu.edu.in\n" +
        `• Programme & admission details — ${mdLink("Admissions", "/kahe/admissions")}\n\n` +
        "**Useful links**\n\n" +
        `• Scholarship support for eligible students — ${mdLink("Scholarship", "/kahe/scholarship")}\n` +
        `• Clear and fair fee refund procedures — [Fee refund policy](${FEE_REFUND_PDF}) (PDF)`;
      showEnquiry = false;
      infoCards = [
        ...engineeringAdmissionsCards(),
        ...artsAdmissionsCards(),
      ];
      related = [];
      break;
    }
    case "hostel": {
      const hostel = readJson("JSON/campus/hostel.json");
      const campus = readJson("JSON/campus/campusLife.json");
      const health = readJson("JSON/campus/healthFacilites.json");
      answer = hubContentAnswer("Hostel", [
        {
          title: "Hostel",
          url: "/kahe/campus-life/hostel",
          text:
            stripHtml(hostel?.bannerCon?.bannerCon || "") ||
            "Boys Hostel and Girls Hostel — safe and comfortable residential facilities",
        },
        {
          title: "Campus Life",
          url: "/kahe/campus-life",
          text:
            websiteSnippet(campus?.overview?.content?.[0]?.content || "", 1) ||
            stripHtml(campus?.bannerCon?.bannerCon || ""),
        },
        {
          title: "Health Facilities",
          url: "/kahe/campus-life/health-facilities",
          text:
            stripHtml(health?.bannerCon?.bannerCon || "") ||
            "On-campus medical facilities for a healthy campus community",
        },
      ]);
      showEnquiry = /fee|fees|charge|cost/i.test(query);
      related = [];
      break;
    }
    case "bus": {
      const routes = busRoutes(8);
      answer =
        "KAHE provides transport facilities for both staff and students, so getting to campus is easy.\n\n" +
        "**Bus transport**\n\n" +
        `• Bus routes and timings — ${mdLink("Bus Schedule", "/kahe/bus-schedule")}\n`;
      if (routes.length) answer += routes.map((r) => (r.startsWith("•") ? r : `• ${r}`)).join("\n") + "\n";
      answer +=
        "\n**Distance to the bus stop**\n\n" +
        "• For the exact distance from the college entrance to the nearest bus stop, our Admissions team will be happy to help: +91 422 2980011 – 14 or admissions@kahedu.edu.in";
      showEnquiry = false;
      related = [];
      break;
    }
    case "scholarship": {
      const data = readJson("JSON/scholarship.json");
      const docs = data?.student_att?.content || [];
      const desc = websiteSnippet(data?.student_att?.description || "", 2);
      const bonVoyage = megaMenuDesc(
        "/kahe/office-of-international-affairs/bon-voyage-scholarship"
      );
      const items = [
        {
          title: "Scholarship",
          url: "/kahe/scholarship",
          text: desc || megaMenuDesc("/kahe/scholarship"),
        },
        ...docs
          .filter((d) => d?.title && d?.url)
          .map((d) => ({
            title: d.title,
            url: d.url,
            text: `${d.title} document`,
          })),
        {
          title: "Bon Voyage Scholarship",
          url: "/kahe/office-of-international-affairs/bon-voyage-scholarship",
          text:
            bonVoyage ||
            "Merit-based support for international exposure and study abroad",
        },
      ];
      answer = hubContentAnswer("Scholarship information", items);
      related = [];
      break;
    }
    case "placement": {
      const data = readJson("JSON/Training/overview.json");
      const cell = readJson("JSON/Training/training_&_placements.json");
      const placementUrl = "/kahe/placement";
      const cellUrl = "/kahe/placement/training-and-placement-cell";
      const recruitersUrl = "/kahe/placement/recruiting-companies";
      const contactUrl = "/kahe/placement/contact-details";

      const wantsEligibility = /eligib|criteria|qualify|qualified|cut.?off/i.test(
        query
      );
      const wantsInternship = /internship|internships|\binterns?\b/i.test(query);
      const overviewPoints = websiteBullets(
        data?.Placements?.content?.[0]?.content || "",
        wantsEligibility || wantsInternship ? 4 : 6
      );
      const trainingIntro = websiteSnippet(
        cell?.trainingPlacement?.content?.[0]?.content || "",
        1
      );

      answer = wantsInternship
        ? "**Internships**\n\n"
        : wantsEligibility
          ? "**Placement training**\n\n"
          : "**Placement & Career**\n\n";

      // Website copy only — no invented eligibility / “all students” lines
      const points = wantsInternship
        ? overviewPoints.filter((p) =>
            /internship|employment|placement drive|reputable firms|first year|need-based|MoUs|offers/i.test(
              p
            )
          )
        : overviewPoints;

      for (const point of points.length ? points : overviewPoints) {
        if (/training and placement cell|need-based training|first year|aptitude|soft skills|domain expertise/i.test(point)) {
          answer += `${contentBullet(point, "Training & Placement Cell", cellUrl)}\n`;
        } else if (
          /campus placement|internship|employment|reputable firms/i.test(point)
        ) {
          answer += `${contentBullet(point, "Recruiting Companies", recruitersUrl)}\n`;
        } else if (/1247|offers|reputed companies|MoUs|Centers of Excellence|guidance/i.test(point)) {
          answer += `${contentBullet(point, "Placements", placementUrl)}\n`;
        } else if (/curriculum|industry demands/i.test(point)) {
          answer += `${contentBullet(point, "Training & Placement Cell", cellUrl)}\n`;
        } else {
          answer += `${contentBullet(point, "Placements", placementUrl)}\n`;
        }
      }

      if ((wantsEligibility || wantsInternship) && trainingIntro) {
        answer += `${contentBullet(trainingIntro, "Training & Placement Cell", cellUrl)}\n`;
      }

      answer += `${contentBullet(
        megaMenuDesc(contactUrl) || "Placement cell contact details",
        "Placement Contact",
        contactUrl
      )}\n`;
      related = [];
      break;
    }
    case "library": {
      answer = hubContentAnswer("Library", [
        {
          title: "Library",
          url: "/kahe/academics/library",
          text: megaMenuDesc("/kahe/academics/library") || "Central library resources",
        },
        {
          title: "LMS",
          url: "/kahe/academics/library/learning-management-system-lms",
          text:
            megaMenuDesc("/kahe/academics/library/learning-management-system-lms") ||
            "Learning Management System",
        },
      ]);
      related = [];
      break;
    }
    case "research": {
      answer = hubContentAnswer("Research", [
        {
          title: "Research",
          url: "/kahe/research",
          text: megaMenuDesc("/kahe/research"),
        },
        {
          title: "Research Guidelines",
          url: "/kahe/research/research-guide-lines",
          text: megaMenuDesc("/kahe/research/research-guide-lines"),
        },
        {
          title: "Patents",
          url: "/kahe/research/patents",
          text: megaMenuDesc("/kahe/research/patents"),
        },
        {
          title: "Ph.D Guides",
          url: "/kahe/research/list-of-ph-d-guides-for-research",
          text: megaMenuDesc("/kahe/research/list-of-ph-d-guides-for-research"),
        },
      ]);
      related = [];
      break;
    }
    case "international": {
      answer = hubContentAnswer("International Affairs", [
        {
          title: "Office of International Affairs",
          url: "/kahe/office-of-international-affairs",
          text: megaMenuDesc("/kahe/office-of-international-affairs"),
        },
        {
          title: "International Admissions",
          url: "/kahe/office-of-international-affairs/international-admissions",
          text: megaMenuDesc(
            "/kahe/office-of-international-affairs/international-admissions"
          ),
        },
        {
          title: "Bon Voyage Scholarship",
          url: "/kahe/office-of-international-affairs/bon-voyage-scholarship",
          text: megaMenuDesc(
            "/kahe/office-of-international-affairs/bon-voyage-scholarship"
          ),
        },
      ]);
      related = [];
      break;
    }
    case "campus": {
      const campus = readJson("JSON/campus/campusLife.json");
      const sports = readJson("JSON/campus/sports.json");
      const ncc = readJson("JSON/campus/national-cadet-corps.json");
      const nss = readJson("JSON/campus/nss.json");
      const yrc = readJson("JSON/campus/yrc.json");
      answer = hubContentAnswer("Campus Life", [
        {
          title: "Campus Life",
          url: "/kahe/campus-life",
          text:
            websiteSnippet(campus?.overview?.content?.[0]?.content || "", 1) ||
            stripHtml(campus?.bannerCon?.bannerCon || ""),
        },
        {
          title: "Sports",
          url: "/kahe/campus-life/sports",
          text:
            stripHtml(sports?.bannerCon?.bannerCon || "") ||
            websiteSnippet(sports?.overview?.content?.[0]?.content || "", 1),
        },
        {
          title: "NCC",
          url: "/kahe/campus-life/yugadya-swachh-bharat-ncc-nss/national-cadet-corps",
          text:
            stripHtml(ncc?.bannerCon?.bannerCon || "") ||
            websiteSnippet(ncc?.overview?.content?.[0]?.content || ncc?.bannerCon?.title || "", 1) ||
            "National Cadet Corps",
        },
        {
          title: "NSS",
          url: "/kahe/campus-life/yugadya-swachh-bharat-ncc-nss/national-service-scheme",
          text:
            stripHtml(nss?.bannerCon?.bannerCon || "") ||
            "National Service Scheme",
        },
        {
          title: "YRC",
          url: "/kahe/campus-life/yugadya-swachh-bharat-ncc-nss/youth-red-cross",
          text:
            stripHtml(yrc?.bannerCon?.bannerCon || "") ||
            "Youth Red Cross",
        },
      ]);
      related = [];
      break;
    }
    case "exam": {
      const exam = readJson("JSON/Examination/ExamNotification.json");
      const cia = readJson("JSON/Examination/CiaTest.json");
      const ese = readJson("JSON/Examination/EseTest.json");
      answer = hubContentAnswer("Examinations", [
        {
          title: "Examinations",
          url: "/kahe/examinations",
          text:
            stripHtml(exam?.bannerCon?.bannerCon || "") ||
            "Exam hub for notifications, CIA and ESE",
        },
        {
          title: "Exam Notification",
          url: "/kahe/examinations/exam-notification",
          text:
            stripHtml(exam?.bannerCon?.bannerCon || "") ||
            stripHtml(exam?.examiNotify?.title || "Circular"),
        },
        {
          title: "CIA Test",
          url: "/kahe/examinations/cia-test",
          text:
            stripHtml(cia?.bannerCon?.bannerCon || cia?.bannerCon?.title || "") ||
            "CIA Test",
        },
        {
          title: "ESE Test",
          url: "/kahe/examinations/ese-test",
          text:
            stripHtml(ese?.bannerCon?.bannerCon || ese?.bannerCon?.title || "") ||
            "ESE Test",
        },
      ]);
      showEnquiry = /my result|marksheet|hall ticket/i.test(query);
      related = [];
      break;
    }
    case "location": {
      const addressLine =
        "Karpagam Academy of Higher Education, Eachanari Post, Pollachi Main Road, Coimbatore – 641 021, Tamil Nadu, India";
      answer =
        "KAHE is located in Coimbatore, Tamil Nadu, on Pollachi Main Road. Our Admissions team is happy to help with directions.\n\n" +
        `**Campus address**\n\n• ${addressLine}\n\n` +
        "**Contact**\n\n" +
        "• Phone: +91 422 2980011 – 14\n" +
        "• Email: admissions@kahedu.edu.in\n\n" +
        "**Explore KAHE**\n\n" +
        `• About KAHE and our history — ${mdLink("About Us", "/kahe/about-us")}\n` +
        `• Campus facilities — ${mdLink("Campus Life", "/kahe/campus-life")}`;
      infoCards = cardsFromCollegeFacts(facts, { mode: "location" });
      related = [];
      break;
    }
    case "contact": {
      answer = `**Admissions contact**`;
      infoCards = [
        ...engineeringAdmissionsCards(),
        ...artsAdmissionsCards(),
        ...cardsFromCollegeFacts(facts, { mode: "contact" }).filter(
          (c) => c.type !== "location"
        ),
      ];
      answer +=
        `\n\n• ${mdLink("Admissions", "/kahe/admissions")}\n` +
        `• ${mdLink("How to Apply", "/kahe/admissions/admission-details/how-to-apply")}`;
      related = [];
      break;
    }
    case "ug_programmes": {
      answer = programmeListAnswer(
        "UG Programmes",
        "/kahe/admissions/admission-details/ug-programs",
        programmesByFaculty("JSON/Admission/UGProgramme.json", "UgProgramme")
      );
      related = [];
      break;
    }
    case "pg_programmes": {
      answer = programmeListAnswer(
        "PG Programmes",
        "/kahe/admissions/admission-details/pg-programs",
        programmesByFaculty("JSON/Admission/PGProgramme.json", "PgProgramme")
      );
      related = [];
      break;
    }
    case "research_programmes": {
      answer = programmeListAnswer(
        "Research Programmes",
        "/kahe/admissions/admission-details/research-programs",
        programmesByFaculty(
          "JSON/Admission/researchProgramme.json",
          "ResearchProgramme"
        )
      );
      related = [];
      break;
    }
    case "courses": {
      answer = hubContentAnswer("List of courses", [
        {
          title: "UG Programmes",
          url: "/kahe/admissions/admission-details/ug-programs",
          text:
            megaMenuDesc("/kahe/admissions/admission-details/ug-programs") ||
            "Under Graduate Programmes",
        },
        {
          title: "PG Programmes",
          url: "/kahe/admissions/admission-details/pg-programs",
          text:
            megaMenuDesc("/kahe/admissions/admission-details/pg-programs") ||
            "Post Graduate Programmes",
        },
        {
          title: "Research Programmes",
          url: "/kahe/admissions/admission-details/research-programs",
          text:
            megaMenuDesc("/kahe/admissions/admission-details/research-programs") ||
            "Ph.D / Research Programmes",
        },
      ]);
      related = [];
      break;
    }
    case "about": {
      const about = readJson("JSON/About/Overview.json");
      const text = websiteSnippet(about?.about?.content || "", 2);
      const campus = readJson("JSON/campus/campusLife.json");
      answer = hubContentAnswer("About KAHE", [
        {
          title: "About Us",
          url: "/kahe/about-us",
          text: text || megaMenuDesc("/kahe/about-us"),
        },
        {
          title: "Vision & Mission",
          url: "/kahe/vision-and-mission",
          text: megaMenuDesc("/kahe/vision-and-mission") || "Vision and Mission",
        },
        {
          title: "Campus Life",
          url: "/kahe/campus-life",
          text:
            websiteSnippet(campus?.overview?.content?.[0]?.content || "", 1) ||
            stripHtml(campus?.bannerCon?.bannerCon || ""),
        },
      ]);
      related = [];
      break;
    }
    case "lateral_entry": {
      const how = readJson("JSON/Admission/how-to-apply.json");
      const applyText = stripHtml(
        (how?.HowToApply?.content || []).find((b) =>
          /download|application|mail the filled/i.test(
            `${b.title || ""} ${b.content || ""}`
          )
        )?.content || ""
      );
      answer =
        "Great question! For lateral entry eligibility and the steps for your case, our Admissions team will guide you best.\n\n" +
        "**Lateral entry admission**\n\n" +
        `• Explore the B.E / B.Tech programmes — ${mdLink("UG Programmes", "/kahe/admissions/admission-details/ug-programs")}\n` +
        `• Steps to apply — ${mdLink("How to Apply", "/kahe/admissions/admission-details/how-to-apply")}\n` +
        `• Full admission process — ${mdLink("Admission Procedure", "/kahe/admissions/admission-details/admission-procedure")}\n\n` +
        "**Talk to Admissions**\n\n" +
        "• Phone: +91 422 2980011 – 14\n" +
        "• Email: admissions@kahedu.edu.in";
      void applyText;
      showEnquiry = false;
      infoCards = cardsFromCollegeFacts(facts, { mode: "contact" });
      related = [];
      break;
    }
    case "admissions": {
      const how = readJson("JSON/Admission/how-to-apply.json");
      const applyText = stripHtml(
        (how?.HowToApply?.content || []).find((b) =>
          /download|application|mail the filled/i.test(
            `${b.title || ""} ${b.content || ""}`
          )
        )?.content || ""
      );
      answer = hubContentAnswer("Admissions", [
        {
          title: "Admission Procedure",
          url: "/kahe/admissions/admission-details/admission-procedure",
          text: megaMenuDesc("/kahe/admissions/admission-details/admission-procedure"),
        },
        {
          title: "How to Apply",
          url: "/kahe/admissions/admission-details/how-to-apply",
          text:
            applyText ||
            megaMenuDesc("/kahe/admissions/admission-details/how-to-apply"),
        },
        {
          title: "UG Programmes",
          url: "/kahe/admissions/admission-details/ug-programs",
          text: megaMenuDesc("/kahe/admissions/admission-details/ug-programs"),
        },
        {
          title: "PG Programmes",
          url: "/kahe/admissions/admission-details/pg-programs",
          text: megaMenuDesc("/kahe/admissions/admission-details/pg-programs"),
        },
        {
          title: "International Admissions",
          url: "/kahe/office-of-international-affairs/international-admissions",
          text: megaMenuDesc(
            "/kahe/office-of-international-affairs/international-admissions"
          ),
        },
      ]);
      related = [];
      break;
    }
    default: {
      // Clean website-page-first fallback (used when AI is off or unavailable)
      const ctx = retrieveContext(query, { pageLimit: 6, docLimit: 3 });
      const live = liveSearchWebsiteData(query);
      const pages = (ctx.pages || []).filter((p) => p?.link && p?.title).slice(0, 5);
      const usefulFacts = (live.facts || [])
        .map((f) => ({
          label: String(f.label || "").trim(),
          text: websiteSnippet(f.text || "", 2),
        }))
        .filter(
          (f) =>
            f.text &&
            !/9384049305|9384049306|9384049309|8220333850|7373000137/.test(f.text)
        )
        .slice(0, 2);

      if (pages.length) {
        answer = "Here are the most relevant KAHE pages for your question.\n\n**Explore KAHE**\n\n";
        for (const p of pages) {
          const desc =
            megaMenuDesc(p.link) ||
            stripHtml(p.desc || "") ||
            `Explore ${p.title} on the KAHE website`;
          answer += `${contentBullet(desc, p.title, p.link)}\n`;
        }
        if (usefulFacts.length) {
          answer += "\n**Key Highlights**\n\n";
          for (const f of usefulFacts) {
            answer += `• ${f.text}\n`;
          }
        }
        answer +=
          "\n**Need more details?**\n\n" +
          "• Contact Admissions at +91 422 2980011 or email admissions@kahedu.edu.in";
        related = [];
      } else {
        answer =
          "Our Admissions team will be happy to guide you with the exact details you need.\n\n" +
          "**Contact Admissions**\n\n" +
          "• Call Admissions at +91 422 2980011\n" +
          "• Email admissions@kahedu.edu.in\n\n" +
          "**Explore KAHE**\n\n" +
          `${contentBullet(megaMenuDesc("/kahe/admissions") || "Admissions overview and programmes", "Admissions", "/kahe/admissions")}\n` +
          `${contentBullet(megaMenuDesc("/kahe/admissions/admission-details/how-to-apply") || "Application steps", "How to Apply", "/kahe/admissions/admission-details/how-to-apply")}`;
        related = [];
      }
      break;
    }
  }

  return {
    intent,
    answer: answer.trim(),
    links: related.slice(0, 6),
    infoCards,
    showEnquiry,
    suggestions: suggestionsByIntent[intent] || suggestionsByIntent.default,
  };
}

export function buildCollegeChatResponse(query) {
  const context = retrieveContext(query, { pageLimit: 8, docLimit: 6 });
  const facts = context.collegeFacts || {};
  const built = buildAnswer(query, facts);
  const live = liveSearchWebsiteData(query);

  // Prefer intent links. Do NOT dump unrelated KB PDFs onto hub answers
  // (e.g. List of courses must not get random "Download" docs).
  const intentLinks = filterValidLinks(built.links).slice(0, 6);
  const hubIntents = new Set([
    "courses",
    "fees_hub",
    "campus_hub",
    "for_students",
    "for_parents",
    "support",
    "placement",
    "about",
    "hostel",
    "bus",
    "exam",
    "campus",
    "international",
    "library",
    "research",
    "how_to_apply",
    "mba",
    "mba_eligibility",
    "mba_apply",
    "btech",
    "btech_eligibility",
    "mca",
    "bba",
    "architecture",
    "pharmacy",
    "ug_programmes",
    "pg_programmes",
    "research_programmes",
    "scholarship",
    "affordability",
    "fee_refund",
    "fees",
    "department_faculty",
    "admissions",
    "contact",
    "location",
  ]);
  const docLinks = filterValidLinks(
    (context.documents || []).map((d) => ({
      title: niceDocTitle(d),
      url: d.url,
      reason: isPdfUrl(d.url) ? "PDF" : "",
    }))
  ).slice(0, 6);

  // Never dump unrelated random PDFs onto general/hub local answers
  const finalLinks = intentLinks.length ? intentLinks : [];

  return {
    answer: built.answer,
    links: finalLinks,
    infoCards: built.infoCards || [],
    showEnquiry: built.showEnquiry,
    suggestions: built.suggestions,
    context: {
      ...context,
      pages: [
        ...finalLinks
          .filter((l) => String(l.url).startsWith("/"))
          .map((l) => ({
            title: l.title,
            link: l.url,
            desc: l.reason || "",
          })),
        ...(context.pages || []),
      ].slice(0, 10),
      documents: [
        ...finalLinks.filter((l) => /^https?:/i.test(l.url)),
        ...(context.documents || []),
      ].slice(0, 8),
      docs: [
        ...(live.facts || []).map((f) => ({
          topic: f.label,
          snippets: [f.text],
        })),
        ...(context.docs || []),
      ].slice(0, 10),
      collegeFacts: facts,
      liveIntent: built.intent,
      liveSources: live.sources,
      allPageCount: context.allPageCount,
      faqHits: context.faqHits,
    },
  };
}
