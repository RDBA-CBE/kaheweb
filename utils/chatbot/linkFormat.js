/**
 * Shared helpers for chatbot page/PDF link display.
 * Users should see clickable titles + (PDF) — never "From website JSON documents".
 */

export function isPdfUrl(url = "") {
  return /\.pdf(\?|#|$)/i.test(url) || /wp-content\/uploads/i.test(url);
}

export function titleFromDocUrl(url = "") {
  try {
    return decodeURIComponent(String(url).split("/").pop() || "")
      .replace(/[-_]+/g, " ")
      .replace(/\.pdf$/i, "")
      .trim();
  } catch {
    return "";
  }
}

/** Prefer a real PDF/file name over generic labels like "Download". */
export function niceDocTitle(doc = {}) {
  const raw = String(doc?.title || "").trim();
  const fromUrl = titleFromDocUrl(doc?.url || "");

  if (
    !raw ||
    /^(download|document|pdf|file|link|view|open|here|open brochure|brochure)$/i.test(
      raw
    )
  ) {
    return fromUrl || "PDF document";
  }

  // Short acronyms (e.g. BoS) → prefer descriptive filename when available
  if (raw.length <= 5 && fromUrl && fromUrl.length > raw.length + 4) {
    return fromUrl;
  }

  return raw;
}

function isJunkReason(reason = "") {
  return /website json|json documents?|^pdf$/i.test(String(reason || "").trim());
}

/**
 * One markdown bullet for a link, ready to put inside chat answer text.
 * PDFs: • [File name](url) (PDF)
 * Pages: • [Title](url) — optional short reason
 */
export function formatInlineLinkBullet(link = {}) {
  const url = String(link?.url || "").trim();
  if (!url) return "";

  const title = niceDocTitle({ title: link.title, url });
  const reason = String(link?.reason || "").trim();
  const pdf = isPdfUrl(url) || /^pdf$/i.test(reason);

  if (pdf) return `• [${title}](${url}) (PDF)`;

  const reasonUseful =
    reason &&
    !isJunkReason(reason) &&
    reason.toLowerCase() !== title.toLowerCase() &&
    !title.toLowerCase().includes(reason.toLowerCase());

  return reasonUseful ? `• [${title}](${url}) — ${reason}` : `• [${title}](${url})`;
}
