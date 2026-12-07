/**
 * True when answer has placeholder / fake markdown links like [Page](#).
 */
export function hasJunkPlaceholderLinks(text = "") {
  return /\]\(\s*#\s*\)|\]\(\s*\)|\]\(javascript:/i.test(String(text || ""));
}

/** Fix holes left after removing duplicate page links from sentences. */
function repairBrokenPhrases(text = "") {
  return String(text || "")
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
    // "• :" / "• ." / "• **" left after title strip
    .replace(/^([•\-\*]\s*)[:.\-–]+\s*/gm, "$1")
    .replace(/^([•\-\*]\s*)\*\*\s*\*\*\s*:?\s*/gm, "$1")
    .replace(/^([•\-\*]\s*)\*\*\s*:?\s*/gm, "$1")
    .replace(/\s+on\s+the\s*[.,]/gi, ".")
    .replace(/\s+via\s+the\s*[.,]/gi, ".")
    .replace(/\s+from\s+the\s*[.,]/gi, ".")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/\.\s*\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();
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
 * Normalize chatbot answer text: drop raw markdown hashes, empty bullets,
 * fake (#) links, marketing CTA lines, and duplicate lines.
 */
export function cleanAnswerText(text = "") {
  let t = String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n");

  // Drop fake markdown links entirely
  t = t.replace(/\[[^\]]+\]\(\s*#\s*\)/g, "");
  t = t.replace(/\[[^\]]+\]\(\s*\)/g, "");

  // Mark markdown headings before stripping hashes
  t = t.replace(
    /^(#{1,6})\s+(.+)$/gm,
    (_, _h, title) => `§H§${String(title).trim()}§/H§`
  );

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
      /^(?:[•\-\*]\s*)?(?:\*\*)?(?:Key Recruiters|Placement Testimonials?|MoUs?\b|Centers? of Excellence|Placement Contact)\b/i.test(
        trimmed
      )
    ) {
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
