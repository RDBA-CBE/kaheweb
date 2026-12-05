import { SITE_BASE_URL as SITE_BASE_URL_CONST } from "@/utils/constant.util";

/** Live Next.js site (not the old WordPress host used only for PDF uploads). */
export const SITE_BASE_URL = String(SITE_BASE_URL_CONST || "").replace(
  /\/$/,
  ""
);

export function isSiteAppPath(pathname = "") {
  return String(pathname).startsWith("/kahe");
}

/**
 * Convert chatbot link targets to a safe absolute URL.
 * - /kahe/... pages → SITE_BASE_URL
 * - Wrong absolute /kahe links on other hosts → rewritten to SITE_BASE_URL
 * - PDF / wp-content / other https docs → left unchanged
 */
export function resolveChatHref(url = "", fallbackOrigin = "") {
  const raw = String(url || "").trim();
  if (!raw) return "";

  const base = (SITE_BASE_URL || fallbackOrigin || "").replace(/\/$/, "");

  if (/^https?:\/\//i.test(raw)) {
    try {
      const u = new URL(raw);
      const isPdfOrUpload =
        /\.pdf(\?|#|$)/i.test(u.pathname) || /\/wp-content\//i.test(u.pathname);
      if (isSiteAppPath(u.pathname) && !isPdfOrUpload) {
        return `${base}${u.pathname.replace(/\/$/, "") || ""}${u.search}${u.hash}`;
      }
      return raw;
    } catch {
      return raw;
    }
  }

  const path = raw.startsWith("/") ? raw : `/${raw}`;
  if (isSiteAppPath(path) || path === "/") {
    return `${base}${path.replace(/\/$/, "") || ""}`;
  }
  return `${base}${path}`;
}

/** Normalize absolute site page URLs down to /kahe/... paths for validation. */
export function toInternalPath(url = "") {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) {
    try {
      const u = new URL(raw);
      if (isSiteAppPath(u.pathname)) {
        return u.pathname.replace(/\/$/, "") || "/";
      }
      return raw;
    } catch {
      return raw;
    }
  }
  if (!raw.startsWith("/")) return "";
  return raw.replace(/\/$/, "") || "/";
}
