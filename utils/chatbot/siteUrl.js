import { SITE_BASE_URL as SITE_BASE_URL_CONST } from "@/utils/constant.util";

/** Live Next.js site (not the old WordPress host used only for PDF uploads). */
export const SITE_BASE_URL = String(SITE_BASE_URL_CONST || "").replace(
  /\/$/,
  ""
);

const SITE_HOST_RE = /^(?:www\.)?(?:kaheweb\.vercel\.app|kahedu\.edu\.in|localhost)$/i;

export function isSiteAppPath(pathname = "") {
  const p = String(pathname || "");
  return (
    p.startsWith("/") &&
    !p.startsWith("/api") &&
    !/\.pdf(\?|#|$)/i.test(p) &&
    !/\/wp-content\//i.test(p)
  );
}

/**
 * Convert chatbot link targets to a safe absolute URL.
 * - /... app pages → SITE_BASE_URL
 * - Wrong absolute app links on kahedu/kaheweb → rewritten to SITE_BASE_URL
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
        /\.pdf(\?|#|$)/i.test(u.pathname) ||
        /\/wp-content\//i.test(u.pathname) ||
        /^\/(?:blog|n|policy)(\/|$)/i.test(u.pathname);
      if (SITE_HOST_RE.test(u.hostname) && isSiteAppPath(u.pathname) && !isPdfOrUpload) {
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

/** Normalize absolute site page URLs down to /... paths for validation. */
export function toInternalPath(url = "") {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) {
    try {
      const u = new URL(raw);
      const isUpload =
        /\.pdf(\?|#|$)/i.test(u.pathname) ||
        /\/wp-content\//i.test(u.pathname) ||
        /^\/(?:blog|n|policy)(\/|$)/i.test(u.pathname);
      if (SITE_HOST_RE.test(u.hostname) && isSiteAppPath(u.pathname) && !isUpload) {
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
