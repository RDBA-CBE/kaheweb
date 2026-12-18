/**
 * True when answer has placeholder / fake markdown links like [Page](#).
 */
export function hasJunkPlaceholderLinks(text = "") {
  return /\]\(\s*#\s*\)|\]\(\s*\)|\]\(javascript:/i.test(String(text || ""));
}

/** Fix holes left after removing duplicate page links from sentences. */
function repairBrokenPhrases(text = "") {
  // Protect markdown URLs from whitespace / ".." cleanups that break PDFs
  const urls = [];
  let t = String(text || "").replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (_, label, url) => {
      let fixed = String(url || "")
        .replace(/^https?:\s+/i, "https://")
        .replace(/^https?:\/*(?!\/)/i, "https://");
      const i = urls.length;
      urls.push(fixed);
      return `[${label}](§U${i}§)`;
    }
  );

  t = t
    .replace(/\bDownload the\s+and\s+for\b[^.!\n]*/gi, "")
    .replace(/\bDownload the\s+for\b[^.!\n]*/gi, "")
    .replace(/\bDownload the\s+and\b[^.!\n]*/gi, "")
    .replace(/\bVisit the\s+for\b[^.!\n]*/gi, "")
    .replace(/\bSee the\s+for\b[^.!\n]*/gi, "")
    .replace(/\bOpen the\s+for\b[^.!\n]*/gi, "")
    .replace(/\bCheck the\s+for\b[^.!\n]*/gi, "")
    .replace(/\boffers the\s*\./gi, "offers scholarship support.")
    .replace(/\boffers the\s+/gi, "offers ")
    .replace(/\boffers\s+\./gi, "offers scholarship support.")
    .replace(/\bmust submit a\s*\./gi, "must submit renewal forms.")
    .replace(/\bThe\s+ensures\b/gi, "This ensures")
    .replace(/\bKAHE offers the\s*\./gi, "KAHE offers scholarship options.")
    .replace(/\bHere’s what’s available:\s*/gi, "\n")
    .replace(/\bHere is what(?:'s| is) available:\s*/gi, "\n")
    // "• :" / "• ." / empty "• **" left after title strip (do not eat real **Label**)
    .replace(/^([•\-\*]\s*)[:.\-–]+\s*/gm, "$1")
    .replace(/^([•\-\*]\s*)\*\*\s*\*\*\s*:?\s*/gm, "$1")
    .replace(/^([•\-\*]\s*)\*\*\s*:?\s*$/gm, "$1")
    .replace(/\s+on\s+the\s*[.,]/gi, ".")
    .replace(/\s+via\s+the\s*[.,]/gi, ".")
    .replace(/\s+from\s+the\s*[.,]/gi, ".")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/\.\s*\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();

  return t.replace(/§U(\d+)§/g, (_, i) => urls[Number(i)] || "");
}

/**
 * Turn dense prose into short intro + subheadings + bullet points.
 */
export function formatAnswerForReadability(text = "") {
  let t = String(text || "").replace(/\r\n/g, "\n").trim();
  if (!t) return "";

  // Bullets jammed inside one paragraph → real new lines
  t = t.replace(/\s*[•●]\s+/g, "\n• ");
  t = t.replace(/([^\n])\s+(?=\d+\.\s+[A-Z*])/g, "$1\n");

  // Bold labels like **Government Scholarships:** start a new bullet line
  t = t.replace(
    /([^\n•])\s+(\*\*[^*]{2,60}\*\*\s*:)/g,
    "$1\n• $2"
  );

  // Section titles alone on a line (bold, short, no trailing sentence)
  t = t.replace(
    /(^|\n)\s*(\*\*[^*]{3,70}\*\*)\s*(?=\n|•|$)/g,
    "$1§H§$2§/H§\n"
  );
  // Unwrap ** from heading markers
  t = t.replace(/§H§\*\*([^*]+)\*\*§\/H§/g, "§H§$1§/H§");

  // Split "Label: long text" bullets that got mashed
  t = t
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");

  t = repairBrokenPhrases(t);

  // Drop empty / broken bullets
  const lines = t.split("\n");
  const out = [];
  const seen = new Set();

  for (let line of lines) {
    let trimmed = line.trim();
    if (!trimmed) {
      if (out.length && out[out.length - 1] !== "") out.push("");
      continue;
    }

    // Skip CTA leftovers
    if (
      /^(?:download|visit|see|open|check)\b/i.test(trimmed) &&
      trimmed.length < 40
    ) {
      continue;
    }
    if (/^(?:•\s*)?(?:and for|for eligibility|for more details)\b/i.test(trimmed)) {
      continue;
    }

    // Normalize lone / broken "• :" or "• ."
    if (/^•\s*[:.\-–]*\s*$/.test(trimmed)) continue;
    trimmed = trimmed.replace(/^•\s*[:.\-–]+\s*/, "• ");
    // Drop bullets that lost their label and are only leftover fluff
    if (/^•\s*(?:For students|This merit-based|It covers|The scholarship is open)\b/i.test(trimmed)) {
      // Keep content but add a proper label when title was stripped
      if (/^•\s*For students eager to explore globally/i.test(trimmed)) {
        trimmed = trimmed.replace(
          /^•\s*/,
          "• **International scholarship:** "
        );
      }
    }
    if (/^•\s*:/.test(trimmed)) {
      trimmed = trimmed.replace(/^•\s*:\s*/, "• ");
    }

    // Ensure bullet lines stay bullets
    if (
      !trimmed.startsWith("•") &&
      !trimmed.startsWith("§H§") &&
      /^\*\*[^*]+\*\*\s*:/.test(trimmed)
    ) {
      trimmed = `• ${trimmed}`;
    }

    const key = trimmed
      .replace(/§H§|§\/H§/g, "")
      .replace(/\*\*/g, "")
      .replace(/^•\s+/, "")
      .replace(/\s+/g, " ")
      .toLowerCase();

    if (key.length < 2 || key === ":") continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
  }

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Rewrite "not on website / not published" style lines into positive next steps.
 * Keeps the assistant tone helpful — never frames answers as gaps in the site.
 */
export function softenNegativePhrases(text = "") {
  let t = String(text || "");

  const positiveNextStep =
    "For the latest details for your course, contact Admissions or submit an enquiry";

  // Strip negative "While / Although ... isn't listed / don't promise / don't have ..., " lead-in clauses
  t = t.replace(
    /\b(?:While|Although|Though)\s+[^,.!\n]{0,140}?\b(?:isn['’]?t|aren['’]?t|is\s+not|are\s+not|doesn['’]?t|don['’]?t|do\s+not|does\s+not|can['’]?t|cannot|not)\s+(?:listed|published|posted|shared|available|mentioned|specified|found|provided|shown|included|stated|given|fixed|confirmed|promise|guarantee|have|offer|know)[^,.!\n]*,\s*/gi,
    ""
  );

  // Rewrite any remaining negative "is not / isn't / doesn't list" sentences into positive guidance
  t = t.replace(
    /(?:^|(?<=[.!?]\s+))[^.!\n]{0,160}?\b(?:isn['’]?t|aren['’]?t|is\s+not|are\s+not|doesn['’]?t\s+(?:list|have|mention|show|include|provide|specify)|do\s+not\s+(?:have|list)|cannot\s+find|couldn['’]?t\s+find)\s+(?:listed|published|available|mentioned|specified|found|provided|shown|included|stated|given|fixed|on\s+the\s+(?:site|website)|exact|this|that)[^.!\n]*[.!]?/gi,
    "Our Admissions team will be happy to confirm the latest details for you."
  );

  // Capitalize first letter of sentences left lowercase after stripping a "While ..., " clause
  t = t.replace(/(^|[.!?]\s+|\n)([a-z])/g, (_, pre, ch) => `${pre}${ch.toUpperCase()}`);

  t = t.replace(
    /^[•\-\*]?\s*(?:\*\*)?(?:Exact\s+)?(?:fee(?:s)?(?:\s+amounts?|\s+structure)?|cut-?offs?(?:\s+marks?)?|percentage|marks?|hostel fees?)[^*\n]*(?:not published|not fixed|not listed|not available)[^*\n]*$/gim,
    `• ${positiveNextStep}`
  );

  t = t.replace(
    /^[•\-\*]?\s*.{0,160}(?:not (?:published|listed|available|found|loading)|isn'?t|are not|is not).{0,80}(?:on (?:the )?(?:website|site)|online|in (?:the )?(?:website|current)(?:\s+data)?|as a (?:fixed|dedicated).{0,40})[^*\n]*$/gim,
    `• ${positiveNextStep}`
  );

  t = t.replace(
    /\b(?:Exact\s+)?(?:fee(?:s)?(?:\s+amounts?|\s+structure)?|cut-?offs?(?:\s+marks?)?|percentage|marks?).{0,80}(?:are|is)\s+not\s+(?:published|fixed|listed|available).{0,60}(?:on (?:the )?(?:website|site)|online)\.?/gi,
    positiveNextStep
  );

  t = t.replace(
    /\b(?:That|This)\s+exact\s+point\s+is\s+not\s+(?:listed|loading|available)[^.!\n]*/gi,
    "Share a bit more detail, or submit an enquiry — our admissions team can confirm"
  );

  t = t.replace(
    /\b(?:Details?\s+)?(?:are|is)\s+not\s+available\s+right\s+now\b/gi,
    "We’re here to help"
  );

  t = t.replace(
    /\bCouldn['’]?t find exact details on the site\b/gi,
    "Share your query below — our team will guide you"
  );

  t = t.replace(
    /\b(?:information|details?)\s+(?:is|are)\s+not\s+(?:available|found|listed)\s+on\s+(?:the\s+)?(?:website|site)\b/gi,
    "Admissions can confirm the latest details for you"
  );

  // Drop invented “no criteria / not mentioned” filler bullets
  t = t.replace(
    /^[•\-\*]?\s*.{0,200}(?:no separate (?:eligibility )?criteria|not mentioned beyond|criteria (?:are|is) not (?:listed|published|available|mentioned)|all enrolled students are encouraged).*$/gim,
    ""
  );

  t = t.replace(
    /\bthere is no separate\b[^.!\n]*\bon (?:this|the) website[^.!\n]*/gi,
    "Related documents and contacts are available below"
  );

  // Never show internal/technical source labels to users
  t = t.replace(/\s*[—\-–]\s*From website JSON documents\.?/gi, "");
  t = t.replace(/\bFrom website JSON documents\b\.?/gi, "");

  // Drop common auto-generated filler lines
  t = t.replace(
    /^[•\-\*]?\s*(?:Open (?:a |the )?page(?:s)? below.*|Pick (?:a |an )?topic.*|I found KAHE pages.*|Happy to help further.*|Share your course or topic.*|Reach the admissions team using the contact cards below\.?|Use the address card below\.?|Open UG \/ PG pages below.*)\s*$/gim,
    ""
  );
  t = t.replace(
    /\b(?:Open the pages? below|Pick a page below|for the complete list|Open a link below for details)[^.!\n]*[.!]?\s*/gi,
    ""
  );

  // Replace generic [Download] / [Open Brochure](pdf-url) with the real file name + (PDF)
  t = t.replace(
    /\[(?:Download|Document|PDF|File|Link|View|Open(?:\s+Brochure)?|Brochure)\]\((https?:\/\/[^)\s]+\.pdf[^)\s]*)\)(?:\s*[—\-–]\s*[^\n]*)?/gi,
    (_, url) => {
      let name = "PDF document";
      try {
        name =
          decodeURIComponent(url.split("/").pop() || "")
            .replace(/[-_]+/g, " ")
            .replace(/\.pdf$/i, "")
            .trim() || name;
      } catch {
        /* keep fallback */
      }
      return `[${name}](${url}) (PDF)`;
    }
  );

  return t.replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Normalize chatbot answer text: drop raw markdown hashes, empty bullets,
 * fake (#) links, marketing CTA lines, and duplicate lines.
 */
export function cleanAnswerText(text = "") {
  let t = String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n");

  // Repair broken protocols: "https: kahedu..." / "https:/kahedu..." → https://
  t = t.replace(/https?:\s+/gi, "https://");
  t = t.replace(/https:\/(?!\/)/gi, "https://");
  t = t.replace(/http:\/(?!\/)/gi, "http://");

  // Normalize phone ranges like "+91 422 2980011 — 14" / "– 14" into clean "+91 422 2980011"
  t = t.replace(
    /(\+?91[\s-]*)?0?422[\s-]*2980011\s*[—–-]\s*\d{2}/g,
    "+91 422 2980011"
  );

  // Drop generic marketing filler lines copied from menu descriptions
  t = t.replace(
    /^[•\-\*]?\s*(?:Facilitating seamless access to academic programs and opportunities\.?|Simplifying (?:the )?admission process with accurate guidance\.?|Simplifying global enrollment and welcoming students from around the world\.?)\s*$/gim,
    ""
  );
  // Inline junk sentences (e.g. "• Facilitating seamless access… — [Admissions](…)")
  t = t.replace(
    /Facilitating seamless access to academic programs and opportunities\.?\s*|Simplifying (?:the )?admission process with accurate guidance\.?\s*|Simplifying global enrollment and welcoming students from around the world\.?\s*/gi,
    ""
  );
  // Tidy bullets left with a dangling dash: "• — [Admissions](…)" → "• [Admissions](…)"
  t = t.replace(/^(\s*[•\-\*]\s*)[—–-]\s*/gm, "$1");
  // Fix broken grammar from source text: "Also Candidates can download" → "Candidates can download"
  t = t.replace(/\bAlso\s+Candidates\b/g, "Candidates");

  // Drop fake markdown links entirely
  t = t.replace(/\[[^\]]+\]\(\s*#\s*\)/g, "");
  t = t.replace(/\[[^\]]+\]\(\s*\)/g, "");

  // Mark markdown headings before stripping hashes
  t = t.replace(
    /^(#{1,6})\s+(.+)$/gm,
    (_, _h, title) => `§H§${String(title).trim()}§/H§`
  );

  t = softenNegativePhrases(t);
  t = formatAnswerForReadability(t);

  const lines = t.split("\n");
  const out = [];
  const seen = new Set();

  for (const line of lines) {
    let raw = line;
    let trimmed = raw.trim();

    if (!trimmed) {
      if (out.length && out[out.length - 1] !== "") out.push("");
      continue;
    }

    if (
      /^(?:[•\-\*]|\d+\.)\s*(?:\*\*|__)?[A-Za-z0-9 &,/()+.'’-]+(?:\*\*|__)?\s*:\s*$/.test(
        trimmed
      )
    ) {
      continue;
    }

    raw = raw
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([.,;:])/g, "$1")
      .replace(/:\s*[.,;]+\s*$/g, "")
      .trimEnd();
    trimmed = raw.trim();
    if (!trimmed) continue;

    const key = trimmed
      .replace(/§H§|§\/H§/g, "")
      .replace(/\*\*|__/g, "")
      .replace(/^[•\-\*]\s+/, "")
      .replace(/\s+/g, " ")
      .toLowerCase();

    if (key && seen.has(key)) continue;
    if (key) seen.add(key);

    out.push(raw);
  }

  return out
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Remove inline markdown / page-name links that already appear as bottom link cards.
 * Removes whole CTA phrases so sentences don't break.
 */
export function stripDuplicateInlineLinks(text = "", links = []) {
  let t = String(text || "");
  if (!links?.length) {
    return repairBrokenPhrases(formatAnswerForReadability(t));
  }

  for (const link of links) {
    const url = String(link?.url || "").trim();
    const title = String(link?.title || "")
      .replace(/\*\*/g, "")
      .trim();
    if (!url && !title) continue;

    if (url) {
      const escapedUrl = url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      // Remove whole CTA sentence containing this markdown link when possible
      t = t.replace(
        new RegExp(
          `[^.\\n]*(?:download|visit|see|open|check|from)?\\s*\\[[^\\]]+\\]\\(${escapedUrl}\\/?\\)[^.\\n]*[.!]?`,
          "gi"
        ),
        ""
      );
      t = t.replace(
        new RegExp(`\\[[^\\]]+\\]\\(${escapedUrl}\\/?\\)`, "gi"),
        ""
      );
      t = t.replace(
        new RegExp(escapedUrl.replace(/\/$/, "") + "\\/?", "gi"),
        ""
      );
    }

    if (title) {
      const base = title
        .replace(/\s*\(.*?\)\s*/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (base.length >= 4) {
        const escapedTitle = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        t = t.replace(
          new RegExp(
            `[^.\\n]*(?:download|visit|see|open|check)\\s+(?:the\\s+)?${escapedTitle}(?:\\s+page)?[^.\\n]*[.!]?`,
            "gi"
          ),
          ""
        );
        t = t.replace(
          new RegExp(`\\[[^\\]]*${escapedTitle}[^\\]]*\\]\\([^)]*\\)`, "gi"),
          ""
        );
        // Only strip "Title page" phrase — not bare title (avoids "• :")
        t = t.replace(
          new RegExp(`\\b(?:the\\s+)?${escapedTitle}\\s+page\\b`, "gi"),
          ""
        );
      }
    }
  }

  // If "• **Title**:" lost Title via card overlap, collapse to "• "
  t = t.replace(/^([•\-\*]\s*)(?:\*\*\s*\*\*\s*)?:?\s*/gm, "$1");
  t = t.replace(/^([•\-\*]\s*):+\s*/gm, "$1");

  return repairBrokenPhrases(formatAnswerForReadability(t));
}
