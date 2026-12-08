import fs from "fs";
import path from "path";
import { liveSearchWebsiteData } from "./liveSearch";
import { retrieveContext } from "./retrieve";
import { filterValidLinks } from "./validPages";
import { cardsFromCollegeFacts } from "./infoCards";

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
    .replace(/\s+/g, " ")
    .trim();
}

function detectIntent(q) {
  const query = q.toLowerCase().trim();

  // Support / help hub
  if (/^support\b|need help|customer support|^help$/.test(query)) return "support";

  // First-screen category chips
  if (/^for\s+students?\b/.test(query) || query === "students") return "for_students";
  if (/^for\s+parents?\b/.test(query) || query === "parents") return "for_parents";
  if (/placement\s*&\s*career|placement and career/.test(query)) return "placement";
  if (/courses?\s*&\s*academics|courses and academics/.test(query)) return "courses";
  if (/campus\s*&\s*facilit|campus and facilit/.test(query)) return "campus_hub";
  if (/fees?\s*&\s*scholarship|fees and scholarship/.test(query)) return "fees_hub";

  // Specific FAQs before broad hubs (so "lateral entry admission?" ≠ admissions overview)
  if (/anti[-\s]?ragging|ragging/.test(query)) return "anti_ragging";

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

  if (/\bmba\b/.test(query)) return "mba";
  if (/\bmca\b/.test(query)) return "mca";
  if (/\bbba\b/.test(query)) return "bba";
  if (/b\.?\s*tech|\bbtech\b|\bb\.e\b|engineering/.test(query)) return "btech";
  if (/b\.?arch|architecture|nata/.test(query)) return "architecture";
  if (/pharm|pharmacy/.test(query)) return "pharmacy";
  if (/how to apply|apply now|application form|download application/.test(query))
    return "how_to_apply";
  if (/fee|fees|tuition|hostel fee|cutoff|cut off/.test(query)) return "fees";
  if (/hostel|accommodation|boys hostel|girls hostel/.test(query))
    return "hostel";
  if (/bus|transport|route/.test(query)) return "bus";
  if (/scholarship|sc\/st|post matric/.test(query)) return "scholarship";
  if (/placement|recruiter|campus drive|job offer|career/.test(query))
    return "placement";
  if (/library|lms/.test(query)) return "library";
  if (/research|ph\.?d|patent|viva/.test(query)) return "research";
  if (/international|foreign|study in india|bon voyage/.test(query))
    return "international";
  if (/\bncc\b|\bnss\b|\byrc\b|campus life|sports|health facilit/.test(query))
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
    /department|departments|courses?|programmes?|programs?|what courses|list of|academics/.test(
      query
    )
  )
    return "courses";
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

function howToApplySteps() {
  const data = readJson("JSON/Admission/how-to-apply.json");
  const blocks = data?.HowToApply?.content || [];
  const lines = [];
  for (const block of blocks) {
    if (block.title === "Call Admissions Team") {
      const nums = (block.links || []).map((l) => l.text).join(" / ");
      lines.push(`1. Call Admissions Team: ${nums}`);
    }
    if (block.content && /download|application/i.test(block.content + (block.title || ""))) {
      lines.push(`2. ${stripHtml(block.content)}`);
      if (block.btnUrl) lines.push(`   Download: ${block.btnUrl}`);
    }
    if (block.subtitle === "The Registrar" || /contact information/i.test(block.title || "")) {
      lines.push(`3. Submit to Registrar: ${stripHtml(block.content || "")}`);
    }
  }
  return lines;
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
      "Anti-ragging policy",
    ],
    for_parents: [
      "How to apply",
      "Hostel facilities",
      "Scholarship information",
      "Fee refund policy",
      "Admissions contact",
    ],
    campus_hub: [
      "Hostel facilities",
      "Bus schedule",
      "Sports facilities",
      "NCC and NSS",
      "Health facilities",
    ],
    fees_hub: [
      "Scholarship information",
      "How to apply",
      "Fee refund policy",
      "Admissions contact",
    ],
    mba: [
      "How to apply for MBA",
      "List PG programmes",
      "Hostel facilities",
      "Placement details",
    ],
    btech: [
      "List B.Tech programmes",
      "How to apply",
      "Hostel facilities",
      "Placement details",
    ],
    lateral_entry: [
      "How to apply",
      "List B.Tech programmes",
      "B.Tech eligibility",
      "Admissions contact",
    ],
    documents: [
      "How to apply",
      "B.Tech eligibility",
      "MBA eligibility",
      "Admissions contact",
    ],
    hostel: [
      "Bus schedule",
      "Campus life",
      "Admissions process",
      "Admissions contact",
    ],
    placement: [
      "Recruiting companies",
      "Training and Placement Cell",
      "B.Tech eligibility",
      "MBA eligibility",
    ],
    fees: [
      "Scholarship information",
      "How to apply",
      "Admissions contact",
      "Fee refund policy",
    ],
    courses: [
      "B.Tech eligibility",
      "MBA eligibility",
      "How to apply",
      "UG programmes",
    ],
    location: [
      "Admissions contact",
      "How to apply",
      "Campus & Facilities",
      "Bus schedule",
    ],
    contact: [
      "College location",
      "How to apply",
      "Scholarship information",
      "Placement details",
    ],
    default: [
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
      answer =
        "**Support**\n\n" +
        "• Need help with admissions, courses, hostel, fees or campus details?\n" +
        "• Use the **contact cards** below to reach Admissions\n" +
        "• Or **submit the enquiry form** — our team will get back to you\n";
      showEnquiry = true;
      infoCards = [
        ...engineeringAdmissionsCards(),
        ...artsAdmissionsCards(),
        ...cardsFromCollegeFacts(facts, { mode: "contact" }).filter(
          (c) => c.type === "email" || c.type === "phone"
        ),
      ];
      related = links(
        L("Admissions", "/kahe/admissions", "Contact Admissions"),
        L(
          "How to Apply",
          "/kahe/admissions/admission-details/how-to-apply",
          "Application steps"
        ),
        L("College location", "/kahe/about-us", "Campus address")
      );
      break;
    }
    case "for_students": {
      answer =
        "Here are the main student sections on the KAHE website.\n\n" +
        "You can check admissions & apply steps, exams, hostel, bus routes, campus life, and student-related policies. Pick a topic below or ask a specific question.";
      related = links(
        L("Students", "/kahe/students", "Student information"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Application steps"),
        L("Examinations", "/kahe/examinations", "Exam hub"),
        L("Hostel", "/kahe/campus-life/hostel", "Hostel facilities"),
        L("Bus Schedule", "/kahe/bus-schedule", "Transport routes")
      );
      break;
    }
    case "for_parents": {
      answer =
        "For parents looking at KAHE: start with admissions process, programmes, hostel, scholarships, and fee-related documents.\n\n" +
        `Admissions contact: ${facts.admissionsPhone || "see Admissions page"} | ${facts.admissionsEmail || "admissions@kahedu.edu.in"}`;
      related = links(
        L("Admissions", "/kahe/admissions", "Admissions overview"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply steps"),
        L("Hostel", "/kahe/campus-life/hostel", "Hostel"),
        L("Scholarship", "/kahe/scholarship", "Scholarships"),
        L(
          "Fee Refund Policy",
          "https://kahedu.edu.in/n/wp-content/uploads/2023/07/fee-refund-policy.pdf",
          "Refund policy PDF"
        )
      );
      break;
    }
    case "campus_hub": {
      answer =
        "Campus & facilities at KAHE include hostel, transport, sports, health services, and student clubs like NCC, NSS and YRC.\n\nOpen a page below for details.";
      related = links(
        L("Campus Life", "/kahe/campus-life", "Campus overview"),
        L("Hostel", "/kahe/campus-life/hostel", "Hostel"),
        L("Bus Schedule", "/kahe/bus-schedule", "Bus routes"),
        L("Sports", "/kahe/campus-life/sports", "Sports"),
        L("Health Facilities", "/kahe/campus-life/health-facilities", "Health"),
        L("NCC / NSS / YRC", "/kahe/campus-life/yugadya-swachh-bharat-ncc-nss", "Student bodies")
      );
      break;
    }
    case "fees_hub": {
      answer =
        "**Fees & Scholarships**\n\n" +
        "Exact fee amounts are not published as fixed numbers on the website.\n\n" +
        "• **Scholarships:** Government and institutional options with forms/circulars\n" +
        "• **Fee refund policy:** Downloadable refund policy PDF\n" +
        "• **Course fees:** Share your course via enquiry for the latest structure\n\n" +
        "Pick an option below for scholarships, apply steps, or refund policy.";
      showEnquiry = false;
      related = links(
        L("Scholarship", "/kahe/scholarship", "Scholarship options"),
        L("Admissions", "/kahe/admissions", "Admissions contact"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply"),
        L(
          "Fee Refund Policy",
          "https://kahedu.edu.in/n/wp-content/uploads/2023/07/fee-refund-policy.pdf",
          "Refund policy PDF"
        )
      );
      break;
    }
    case "mba": {
      answer =
        "**MBA eligibility**\n\n" +
        "**Process**\n" +
        "• Submit the application with testimonials\n" +
        "• Eligible candidates will be called for admission\n\n" +
        "**Programme**\n" +
        "• 2-year MBA (intake 120)\n" +
        "• Specialisations: Finance, Marketing, HR, MIS, Operations\n\n" +
        "**Cut-off**\n" +
        "• Exact percentage / cut-off is not fixed on the website\n\n" +
        "**Contact**\n" +
        "• For personal eligibility, use the Arts & Management numbers below or submit an enquiry";
      infoCards = artsAdmissionsCards();
      related = links(
        L("Admission Procedure", "/kahe/admissions/admission-details/admission-procedure", "PG / Management process"),
        L("PG Programmes", "/kahe/admissions/admission-details/pg-programs", "MBA listed here"),
        L("Department of Management", "/kahe/academics/arts-science-and-humanities/department-of-management", "MBA details"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Application steps")
      );
      showEnquiry = /cutoff|percentage|marks|eligib/i.test(query);
      break;
    }
    case "mca": {
      answer =
        "**MCA admissions**\n\n" +
        `• ${stripHtml(admissionPro()?.programmes?.desc || "Submit application with testimonials; eligible candidates will be called for admission.")}\n\n` +
        "**Eligibility marks**\n" +
        "• Exact marks are not fixed online — use the Arts & Management admissions card below";
      infoCards = artsAdmissionsCards();
      related = links(
        L("PG Programmes", "/kahe/admissions/admission-details/pg-programs", "MCA programme"),
        L("Admission Procedure", "/kahe/admissions/admission-details/admission-procedure", "Process"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply")
      );
      showEnquiry = true;
      break;
    }
    case "bba": {
      answer =
        "KAHE offers BBA (intake 120) in the Department of Management.\n\n" +
        `${stripHtml(admissionPro()?.programmes?.desc || "")}\n\n` +
        "Open the Management department page for curriculum and details.";
      related = links(
        L("Department of Management", "/kahe/academics/arts-science-and-humanities/department-of-management", "BBA & MBA"),
        L("UG Programmes", "/kahe/admissions/admission-details/ug-programs", "UG list"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply")
      );
      break;
    }
    case "btech": {
      const eng = admissionPro()?.Engineering;
      const list = ugEngineeringList();
      answer =
        "**B.E / B.Tech admissions**\n\n" +
        (eng?.desc
          ? `• ${stripHtml(eng.desc)}\n`
          : "• Submit application with testimonials\n• Appear for entrance exam\n• Admission is based on entrance + +2 marks\n") +
        "\n**Cut-off**\n" +
        "• Exact cut-off marks are not published as a fixed number online\n";
      if (list.length) {
        answer += "\n**Engineering programmes**\n";
        answer += list.map((p) => `• ${p}`).join("\n") + "\n";
      }
      answer +=
        "\n**Next step**\n" +
        "• Call Engineering admissions using the numbers below, or open UG Programmes";
      infoCards = engineeringAdmissionsCards();
      related = links(
        L("Admission Procedure", "/kahe/admissions/admission-details/admission-procedure", "Engineering process"),
        L("UG Programmes", "/kahe/admissions/admission-details/ug-programs", "B.E / B.Tech list"),
        L("Faculty of Engineering", "/kahe/academics/engineering", "Departments"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply")
      );
      showEnquiry = /cutoff|percentage|marks required/i.test(query);
      break;
    }
    case "architecture": {
      const arch = admissionPro()?.architecture;
      answer = `Architecture admissions at KAHE:\n\n${stripHtml(arch?.desc || "For B.Arch, submit application with NATA score.")}\n\nProgrammes include B.Arch and B.Des (Interior / Fashion).`;
      related = links(
        L("Admission Procedure", "/kahe/admissions/admission-details/admission-procedure", "Architecture process"),
        L("Faculty of Architecture", "/kahe/academics/architecture", "Architecture faculty"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply")
      );
      break;
    }
    case "pharmacy": {
      answer = `Pharmacy admissions at KAHE:\n\n${stripHtml(admissionPro()?.pharmacy?.desc || "Submit application with testimonials; eligible candidates will be called for admission.")}`;
      related = links(
        L("Faculty of Pharmacy", "/kahe/academics/pharmacy", "Pharmacy"),
        L("PG Programmes", "/kahe/admissions/admission-details/pg-programs", "Pharm programmes"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply")
      );
      break;
    }
    case "anti_ragging": {
      answer =
        "KAHE has an Anti-Ragging Committee. There is no separate /kahe/students/anti-ragging page in this website app, but the official Anti-Ragging Committee document is available as a PDF from the website data.\n\nYou can also check Statutory Committees and Students sections for related institutional information.";
      related = links(
        L(
          "Anti-Ragging Committee PDF",
          "https://kahedu.edu.in/n/wp-content/uploads/2024/11/Anti-Ragging-Committee.pdf",
          "Official Anti-Ragging Committee document"
        ),
        L("Statutory Committees", "/kahe/statutory-committees", "Institutional committees"),
        L("Students", "/kahe/students", "Student information"),
        L("NSS / Campus activities", "/kahe/campus-life/yugadya-swachh-bharat-ncc-nss", "Awareness programmes")
      );
      break;
    }
    case "documents": {
      const eng = stripHtml(admissionPro()?.Engineering?.desc || "");
      const arts = stripHtml(admissionPro()?.programmes?.desc || "");
      const arch = stripHtml(admissionPro()?.architecture?.desc || "");
      answer =
        "For KAHE admission, the website asks you to submit the filled application along with your testimonials (supporting academic documents).\n\n";
      answer += "Based on official admission procedure pages:\n";
      answer += `• Arts / Science / Management / Pharmacy: ${arts || "Application + testimonials; eligible candidates will be called for admission."}\n`;
      answer += `• Engineering (B.E / B.Tech): ${eng || "Application + testimonials, entrance exam, and +2 marks."}\n`;
      answer += `• Architecture (B.Arch): ${arch || "Application with NATA score (for B.Arch) / testimonials for other programmes."}\n\n`;
      answer +=
        "Also for postal applications: download the form and mail the filled form with a DD in favour of “Karpagam Academy of Higher Education”, payable at Coimbatore.\n\n";
      answer +=
        "A full item-wise checklist (TC, community certificate, photos, etc.) is not published as a fixed list on the website. For the exact document list for your course, submit the enquiry form or call admissions.\n\n";
      answer += `Admissions: ${facts.admissionsPhone || ""} | ${facts.admissionsEmail || ""} | 9384049305 / 9384049307 / 9384049309`;
      showEnquiry = true;
      related = links(
        L("Admission Procedure", "/kahe/admissions/admission-details/admission-procedure", "Faculty-wise process"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Application + DD instructions"),
        L("Downloads", "/kahe/admissions/downloads", "Application forms by faculty"),
        L("Admissions", "/kahe/admissions", "Admissions contact")
      );
      break;
    }
    case "how_to_apply": {
      const steps = howToApplySteps();
      answer =
        "Here is how to apply to KAHE:\n\n" +
        (steps.length ? steps.join("\n") : "Contact admissions and download the application form from the admissions downloads page.") +
        `\n\nEmail: admissions@kahedu.edu.in | Phone: ${facts.admissionsPhone}`;
      related = links(
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Steps"),
        L("Downloads", "/kahe/admissions/downloads", "Application forms"),
        L("Admissions", "/kahe/admissions", "Overview")
      );
      break;
    }
    case "fees": {
      answer =
        "**Fees**\n\n" +
        "• Exact fee structure / hostel fees / cut-off amounts are not published as fixed numbers on the website\n" +
        "• Submit an enquiry with your course interest for the latest fee details\n" +
        "• Or use the admissions contact cards below";
      showEnquiry = true;
      infoCards = [
        ...engineeringAdmissionsCards(),
        ...artsAdmissionsCards(),
      ];
      related = links(
        L("Admissions", "/kahe/admissions", "Contact admissions"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply"),
        L("Scholarship", "/kahe/scholarship", "Scholarship options"),
        L("Fee Refund Policy", "https://kahedu.edu.in/n/wp-content/uploads/2023/07/fee-refund-policy.pdf", "Refund policy PDF")
      );
      break;
    }
    case "hostel": {
      answer =
        "**Hostel facilities**\n\n" +
        "KAHE provides separate residential hostels for students.\n\n" +
        "• **Boys Hostel:** On-campus residential facility\n" +
        "• **Girls Hostel:** On-campus residential facility\n" +
        "• **Support:** Safe stay with campus community life\n\n" +
        "For hostel fees or allotment, submit an enquiry.";
      showEnquiry = /fee|fees|charge|cost/i.test(query);
      related = links(
        L("Hostel", "/kahe/campus-life/hostel", "Boys & Girls hostel"),
        L("Campus Life", "/kahe/campus-life", "Campus facilities"),
        L("Health Facilities", "/kahe/campus-life/health-facilities", "Campus health")
      );
      break;
    }
    case "bus": {
      const routes = busRoutes(8);
      answer =
        "**Bus & transport**\n\n" +
        "KAHE Department of Transport runs buses for staff and students.\n\n" +
        "**Sample routes**\n" +
        (routes.join("\n") || "• Full route list is on the Bus Schedule card below");
      related = links(
        L("Bus Schedule", "/kahe/bus-schedule", "Routes, timings and stops")
      );
      break;
    }
    case "scholarship": {
      const data = readJson("JSON/scholarship.json");
      const docs = (data?.student_att?.content || []).slice(0, 5);
      answer =
        "**Scholarships at KAHE**\n\n" +
        "KAHE supports students through government and institutional scholarship options.\n\n" +
        "**What you can find**\n" +
        "• **Government scholarships:** SC/ST and other schemes (including Post-matric support)\n" +
        "• **Forms & circulars:** Downloadable scholarship / renewal documents\n" +
        "• **International support:** Related scholarship pages under International Affairs\n";
      if (docs.length) {
        answer += "\n**Available documents**\n";
        answer += docs.map((d) => `• ${d.title}`).join("\n");
      }
      related = links(
        L("Scholarship", "/kahe/scholarship", "Scholarship overview"),
        L(
          "Bon Voyage Scholarship",
          "/kahe/office-of-international-affairs/bon-voyage-scholarship",
          "International scholarship"
        ),
        ...docs.slice(0, 3).map((d) => L(d.title, d.url, "Scholarship document"))
      );
      break;
    }
    case "placement": {
      const data = readJson("JSON/Training/overview.json");
      const text = stripHtml(data?.Placements?.content?.[0]?.content || "");
      const offersMatch = text.match(
        /(?:over\s+)?(\d[\d,]*)\s+offers?.+?(\d+)\s+(?:reputed\s+)?companies/i
      );
      answer =
        "**Placement & Career**\n\n" +
        "KAHE Training & Placement Cell supports career readiness from the first year.\n\n" +
        "**Training**\n" +
        "• Need-based training from year one\n" +
        "• Aptitude, soft skills and domain expertise\n" +
        "• Curriculum updated to match industry needs\n\n" +
        "**Campus drives**\n" +
        "• Internship and job opportunities before graduation\n" +
        "• Guidance for successful career paths\n" +
        "• MoUs & Centres of Excellence with industry partners\n";
      if (offersMatch) {
        answer +=
          `\n**2023–2024 highlights**\n` +
          `• **${offersMatch[1]}+ offers** from **${offersMatch[2]}** companies\n`;
      }
      answer += "\nOpen the pages below for recruiters, training cell and contact.";
      related = links(
        L("Placements", "/kahe/placement", "Placement overview"),
        L(
          "Training & Placement Cell",
          "/kahe/placement/training-and-placement-cell",
          "Training cell"
        ),
        L(
          "Recruiting Companies",
          "/kahe/placement/recruiting-companies",
          "Recruiter list"
        ),
        L(
          "Placement Contact",
          "/kahe/placement/contact-details",
          "Contact details"
        )
      );
      break;
    }
    case "library": {
      answer =
        "KAHE has a central Library with Learning Management System (LMS) support for students and faculty.\n\nOpen the Library page for resources and LMS access.";
      related = links(
        L("Library", "/kahe/academics/library", "Central library"),
        L("LMS", "/kahe/academics/library/learning-management-system-lms", "Learning Management System")
      );
      break;
    }
    case "research": {
      answer =
        "KAHE Research section covers research guidelines, Ph.D guides/scholars, patents, publications, funded projects and viva-voce information.\n\nOpen Research pages for the topic you need.";
      related = links(
        L("Research", "/kahe/research", "Research overview"),
        L("Research Guidelines", "/kahe/research/research-guide-lines", "Guidelines"),
        L("Patents", "/kahe/research/patents", "Patents"),
        L("Ph.D Guides", "/kahe/research/list-of-ph-d-guides-for-research", "Guides")
      );
      break;
    }
    case "international": {
      answer =
        "Office of International Affairs at KAHE supports international admissions, collaborations, exchange programmes, foreign languages and scholarships like Bon Voyage.\n\nOpen the International Affairs section for details.";
      related = links(
        L("Office of International Affairs", "/kahe/office-of-international-affairs", "International office"),
        L("International Admissions", "/kahe/office-of-international-affairs/international-admissions", "Foreign admissions"),
        L("Bon Voyage Scholarship", "/kahe/office-of-international-affairs/bon-voyage-scholarship", "Scholarship")
      );
      break;
    }
    case "campus": {
      answer =
        "KAHE Campus Life includes sports, hostel, health facilities, NCC, NSS, YRC, events and more student activities.\n\nPick a page below for the activity you want.";
      related = links(
        L("Campus Life", "/kahe/campus-life", "Overview"),
        L("Sports", "/kahe/campus-life/sports", "Sports"),
        L("NCC", "/kahe/campus-life/yugadya-swachh-bharat-ncc-nss/national-cadet-corps", "NCC"),
        L("NSS", "/kahe/campus-life/yugadya-swachh-bharat-ncc-nss/national-service-scheme", "NSS"),
        L("YRC", "/kahe/campus-life/yugadya-swachh-bharat-ncc-nss/youth-red-cross", "Youth Red Cross")
      );
      break;
    }
    case "exam": {
      answer =
        "Examination section covers CIA tests, ESE tests, exam notifications, forms and reforms.\n\nOpen the relevant exam page below. For personal results not listed on site, use the enquiry form.";
      showEnquiry = /my result|marksheet|hall ticket/i.test(query);
      related = links(
        L("Examinations", "/kahe/examinations", "Exam hub"),
        L("Exam Notification", "/kahe/examinations/exam-notification", "Notifications"),
        L("CIA Test", "/kahe/examinations/cia-test", "CIA"),
        L("ESE Test", "/kahe/examinations/ese-test", "ESE")
      );
      break;
    }
    case "location": {
      answer =
        "**KAHE campus location**\n\nUse the address card below. The campus is on Pollachi Main Road and is well connected by road and public transport.";
      infoCards = cardsFromCollegeFacts(facts, { mode: "location" });
      related = links(
        L("About Us", "/kahe/about-us", "About KAHE"),
        L("Campus Life", "/kahe/campus-life", "Campus facilities"),
        L("Admissions", "/kahe/admissions", "Admissions contact")
      );
      break;
    }
    case "contact": {
      answer =
        `**${facts.name || "KAHE"} — Admissions contact**\n\n` +
        "Reach the admissions team using the contact cards below.";
      infoCards = [
        ...engineeringAdmissionsCards(),
        ...artsAdmissionsCards(),
        ...cardsFromCollegeFacts(facts, { mode: "contact" }).filter(
          (c) => c.type !== "location"
        ),
      ];
      related = links(
        L("Admissions", "/kahe/admissions", "Admissions contact"),
        L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply help")
      );
      break;
    }
    case "courses": {
      const eng = ugEngineeringList().slice(0, 8);
      const arts = ugArtsList().slice(0, 8);
      const pg = pgList().slice(0, 8);
      answer =
        "**List of courses**\n\n" +
        "KAHE offers programmes across Engineering, Arts & Science, Architecture and Pharmacy.\n\n" +
        "**Undergraduate Programmes (UG)**\n" +
        "• 4-year degrees in engineering, arts, science, commerce, management and more\n";
      if (eng.length) {
        answer += "\n**Engineering**\n";
        answer += eng.map((name) => `• ${name}`).join("\n") + "\n";
      }
      if (arts.length) {
        answer += "\n**Arts & Science**\n";
        answer += arts.map((name) => `• ${name}`).join("\n") + "\n";
      }
      answer +=
        "\n**Postgraduate Programmes (PG)**\n" +
        "• 2-year master’s programmes including MBA, M.Sc., M.Tech and related specialisations\n";
      if (pg.length) {
        answer += "\n**PG samples**\n";
        answer += pg.map((name) => `• ${name}`).join("\n") + "\n";
      }
      answer +=
        "\n**PhD / Research Programmes**\n" +
        "• Research-focused doctoral studies across faculties\n\n" +
        "**Diploma & Certificate**\n" +
        "• Short-term skill-based programmes for career enhancement\n\n" +
        "Open UG / PG pages below for the complete list.";
      related = links(
        L("UG Programmes", "/kahe/admissions/admission-details/ug-programs", "Full undergraduate list"),
        L("PG Programmes", "/kahe/admissions/admission-details/pg-programs", "Full postgraduate list"),
        L("Research Programmes", "/kahe/admissions/admission-details/research-programs", "PhD / research"),
        L("Academics", "/kahe/academics", "Faculties and departments")
      );
      break;
    }
    case "about": {
      const about = readJson("JSON/About/Overview.json");
      const text = stripHtml(about?.about?.content || "");
      answer =
        (text || `${facts.name} is a Deemed to be University in Coimbatore.`) +
        `\n\nCampus: ${facts.location}`;
      related = links(
        L("About Us", "/kahe/about-us", "About KAHE"),
        L("Vision & Mission", "/kahe/vision-and-mission", "Vision"),
        L("Campus Life", "/kahe/campus-life", "Campus")
      );
      break;
    }
    case "lateral_entry": {
      answer =
        "**Lateral entry admission**\n\n" +
        "• Full lateral-entry seat / branch-wise details are **not published as a dedicated page** on this website\n" +
        "• Please **contact Admissions** for eligibility, vacancies and the process for your diploma / branch\n" +
        "• For further details, **submit the enquiry form** below — the team will get back to you";
      showEnquiry = true;
      infoCards = cardsFromCollegeFacts(facts, { mode: "contact" });
      related = links(
        L("Admissions", "/kahe/admissions", "Contact Admissions"),
        L(
          "How to Apply",
          "/kahe/admissions/admission-details/how-to-apply",
          "Application steps"
        ),
        L(
          "UG Programmes",
          "/kahe/admissions/admission-details/ug-programs",
          "B.E. / B.Tech programmes"
        ),
        L(
          "Admission Procedure",
          "/kahe/admissions/admission-details/admission-procedure",
          "Engineering admission process"
        )
      );
      break;
    }
    case "admissions": {
      answer =
        "**Admissions Process Overview**\n\n" +
        "KAHE admissions cover UG, PG and Research programmes across Engineering, Arts & Science, Architecture and Pharmacy. Pick a topic below for the full steps.";
      related = links(
        L(
          "Admission Procedure",
          "/kahe/admissions/admission-details/admission-procedure",
          "Step-by-step guide for applying to UG/PG programmes"
        ),
        L(
          "How to Apply",
          "/kahe/admissions/admission-details/how-to-apply",
          "Detailed instructions for submission and document requirements"
        ),
        L(
          "UG Programmes",
          "/kahe/admissions/admission-details/ug-programs",
          "List of undergraduate courses and eligibility criteria"
        ),
        L(
          "PG Programmes",
          "/kahe/admissions/admission-details/pg-programs",
          "List of postgraduate courses and eligibility criteria"
        ),
        L(
          "International Admissions",
          "/kahe/office-of-international-affairs/international-admissions",
          "Process for international students and global enrollment"
        )
      );
      break;
    }
    default: {
      // Live JSON search + page retrieval fallback (used when AI is off / fails)
      const live = liveSearchWebsiteData(query);
      const ctx = retrieveContext(query, { pageLimit: 6, docLimit: 4 });
      if (live.facts?.length) {
        answer = `**About your question**\n\n`;
        for (const fact of live.facts.slice(0, 4)) {
          const label = String(fact.label || "Detail").trim();
          const text = String(fact.text || "").trim();
          if (!text) continue;
          answer += `**${label}**\n`;
          // Split long prose into short bullets when possible
          const bits = text
            .split(/(?<=\.)\s+/)
            .map((s) => s.trim())
            .filter(Boolean);
          if (bits.length > 1 && bits.length <= 6) {
            answer += bits.map((b) => `• ${b}`).join("\n") + "\n\n";
          } else {
            answer += `• ${text}\n\n`;
          }
        }
        related = live.links?.length
          ? live.links
          : (ctx.pages || []).map((p) =>
              L(p.title, p.link, p.desc || "Related page")
            );
      } else if (ctx.pages?.length) {
        answer =
          "**Related information**\n\n" +
          "I found KAHE pages that match your question. Open a link below for details, or ask with a course name (MBA, B.Tech, hostel, placement).";
        related = ctx.pages.map((p) => L(p.title, p.link, p.desc || "Related"));
      } else {
        answer =
          "**Need a bit more detail**\n\n" +
          "• That exact point is not listed clearly in the current website data\n" +
          "• Submit an enquiry and the admissions team can confirm\n";
        showEnquiry = true;
        related = links(
          L("Admissions", "/kahe/admissions", "Contact admissions"),
          L("How to Apply", "/kahe/admissions/admission-details/how-to-apply", "Apply help")
        );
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

  const safeLinks = filterValidLinks([
    ...built.links,
    ...(context.documents || []).map((d) => ({
      title: d.title,
      url: d.url,
      reason: "From website JSON documents",
    })),
  ]).slice(0, 6);

  // Prefer intent links; if filter removed all, keep only validated ones
  const finalLinks =
    filterValidLinks(built.links).length > 0
      ? filterValidLinks(built.links).slice(0, 6)
      : safeLinks;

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
