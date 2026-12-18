/**
 * Build / extract structured info cards (location, phone, email, web)
 * so the chatbot can show them with icons.
 */

export function cardsFromCollegeFacts(facts = {}, { mode = "contact" } = {}) {
  const cards = [];
  if (facts.location) {
    cards.push({
      type: "location",
      label: "Campus Address",
      value: String(facts.location).trim(),
    });
  }
  if (mode === "location") return cards;

  if (facts.admissionsPhone) {
    cards.push({
      type: "phone",
      label: "Admissions Phone",
      value: String(facts.admissionsPhone).trim(),
    });
  }
  if (facts.admissionsMobiles?.length) {
    cards.push({
      type: "mobile",
      label: "Admissions Mobile",
      value: facts.admissionsMobiles.map((n) => String(n).trim()).join("\n"),
    });
  }
  if (facts.admissionsEmail) {
    cards.push({
      type: "email",
      label: "Admissions Email",
      value: String(facts.admissionsEmail).trim(),
    });
  }
  if (facts.website) {
    cards.push({
      type: "web",
      label: "Website",
      value: String(facts.website).trim(),
    });
  }
  return cards;
}

export function extractInfoCards(text = "") {
  const raw = String(text || "");
  const cards = [];
  const seen = new Set();

  const push = (type, label, value) => {
    const v = String(value || "").replace(/\*\*/g, "").trim();
    if (!v) return;
    const key = `${type}:${v.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    cards.push({ type, label, value: v });
  };

  // Email
  const emails = raw.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  emails.forEach((e) => push("email", "Email", e));

  // Phone-like (avoid years like 1956)
  const phones =
    raw.match(
      /(?:\+91[\s-]*)?(?:\d{3,4}[\s-]*){2,4}\d{3,4}(?:\s*[–-]\s*\d{1,4})?/g
    ) || [];
  phones.forEach((p) => {
    const digits = p.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) return;
    if (/^(19|20)\d{2}$/.test(digits)) return;
    push("phone", "Phone", p.trim());
  });

  // Location / address lines
  const locMatch = raw.match(
    /(?:located at|address[:\s]+|campus[:\s]+)?([^*\n]*Eachanari[^*\n]*India\.?)/i
  );
  if (locMatch?.[1]) {
    push("location", "Campus Address", locMatch[1].replace(/^[:\s-]+/, ""));
  } else if (/coimbatore/i.test(raw) && /641\s*021|pollachi|eachanari/i.test(raw)) {
    const line = raw
      .split(/\n/)
      .map((l) => l.replace(/\*\*/g, "").trim())
      .find((l) => /eachanari|pollachi main road|641\s*021/i.test(l));
    if (line) {
      push(
        "location",
        "Campus Address",
        line.replace(/^(?:•\s*)?(?:campus address|address|location)\s*[:\-–]\s*/i, "")
      );
    }
  }

  // Website
  const webs = raw.match(/https?:\/\/(?:www\.)?kahedu\.edu\.in\/?/gi) || [];
  webs.forEach((w) => push("web", "Website", w.replace(/\/$/, "")));

  return cards;
}

/** Remove lines/sentences already shown as info cards to avoid duplicate prose. */
export function stripCardOverlapFromText(text = "", cards = []) {
  if (!cards.length) return String(text || "");
  let t = String(text || "");

  for (const card of cards) {
    // Never strip URLs (e.g. the website card) out of link text — that breaks "https://" links
    if (!card?.value || /^https?:\/\//i.test(card.value) || card.type === "web") continue;
    const escaped = card.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    t = t.replace(new RegExp(escaped, "gi"), "");
  }

  t = t
    .replace(/\*\*+/g, "**")
    .replace(/^([•\-\*]\s*)(?:\*\*\s*\*\*\s*)?:?\s*/gm, "$1")
    .replace(/^([•\-\*]\s*):+\s*/gm, "$1")
    // Phones stripped → avoid "Call Admissions Team: / /"
    .replace(/(?<!https?):\s*(?:\/\s*)+/gi, ": ")
    .replace(/\s+\/\s+(?=\/|\s|$)/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .replace(
      /^(?:•\s*)?(?:Phone|Mobile|Email|Address|Location|Website)\s*:\s*$/gim,
      ""
    )
    .replace(/located at\s*[.,]*/gi, "")
    .replace(/\(\s*KAHE\s*\)\s*is\s*\./gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  // Drop fluff marketing leftovers after stripping address
  t = t
    .replace(
      /The campus is strategically positioned[\s\S]*?(?:\n|$)/gi,
      ""
    )
    .replace(/It['’]s well-connected via road[\s\S]*?(?:\n|$)/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^([•\-\*]\s*):+\s*/gm, "$1")
    .trim();

  return t;
}
