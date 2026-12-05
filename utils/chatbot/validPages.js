import fs from "fs";
import path from "path";
import knowledgeBase from "@/data/chatbot/knowledgeBase.json";
import { SITE_BASE_URL, toInternalPath } from "./siteUrl";

let cachedRouteSet = null;

function walkAppRoutes(dir, base = "") {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    // skip dynamic segments for exact allow-list; they can't be linked generically
    if (entry.name.startsWith("[")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkAppRoutes(full, `${base}/${entry.name}`));
    } else if (/^page\.(js|jsx|tsx)$/.test(entry.name)) {
      results.push((base || "/").replace(/\/$/, "") || "/");
    }
  }
  return results;
}

export function getValidRouteSet() {
  if (cachedRouteSet) return cachedRouteSet;
  const fromApp = walkAppRoutes(path.join(process.cwd(), "app/kahe"), "/kahe");
  const fromKb = (knowledgeBase.pages || [])
    .map((p) => p.link)
    .filter((l) => typeof l === "string" && l.startsWith("/kahe"));

  cachedRouteSet = new Set(
    [...fromApp, ...fromKb, "/"].map((l) => String(l).replace(/\/$/, "") || "/")
  );
  return cachedRouteSet;
}

export function normalizeInternalPath(url = "") {
  try {
    const asInternal = toInternalPath(url);
    if (asInternal.startsWith("/kahe") || asInternal === "/") return asInternal;
    if (/^https?:\/\//i.test(url)) return url;
    let p = String(url).trim();
    if (!p.startsWith("/")) return "";
    p = p.replace(/\/$/, "") || "/";
    return p;
  } catch {
    return "";
  }
}

/**
 * Keep only real site pages or absolute http(s) document links.
 * Drops hallucinated paths like /kahe/students/anti-ragging when page does not exist.
 */
function getKnownDocumentUrls() {
  return new Set((knowledgeBase.documents || []).map((d) => d.url));
}

export function filterValidLinks(links = [], { allowExternal = true } = {}) {
  const routes = getValidRouteSet();
  const knownDocs = getKnownDocumentUrls();
  const out = [];
  const seen = new Set();

  for (const link of links || []) {
    if (!link?.url) continue;
    const raw = String(link.url).trim();

    // Absolute URL that is actually an app page on any host → treat as /kahe path
    const maybePath = toInternalPath(raw);
    if (maybePath.startsWith("/kahe")) {
      if (!routes.has(maybePath)) continue;
      if (seen.has(maybePath)) continue;
      seen.add(maybePath);
      out.push({
        title: link.title || "Open page",
        url: maybePath,
        reason: link.reason || "KAHE website page",
      });
      continue;
    }

    if (/^https?:\/\//i.test(raw)) {
      if (!allowExternal) continue;
      const allowedDoc =
        knownDocs.has(raw) ||
        /kahedu\.edu\.in/i.test(raw) ||
        /kaheweb\.vercel\.app/i.test(raw) ||
        /antiragging\.in/i.test(raw);
      if (!allowedDoc) continue;
      if (seen.has(raw)) continue;
      seen.add(raw);
      out.push({
        title: link.title || "Open document",
        url: raw,
        reason: link.reason || "External document",
      });
      continue;
    }

    const pathOnly = normalizeInternalPath(raw);
    if (!pathOnly || !pathOnly.startsWith("/kahe")) continue;

    if (!routes.has(pathOnly)) continue;
    if (seen.has(pathOnly)) continue;
    seen.add(pathOnly);
    out.push({
      title: link.title || "Open page",
      url: pathOnly,
      reason: link.reason || "KAHE website page",
    });
  }

  return out;
}

export { SITE_BASE_URL };

export function getCatalogPages() {
  const routes = getValidRouteSet();
  return (knowledgeBase.pages || []).filter((p) => {
    if (!p?.link) return false;
    if (/^https?:\/\//i.test(p.link)) return true;
    const pathOnly = normalizeInternalPath(p.link);
    return routes.has(pathOnly);
  });
}
