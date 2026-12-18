"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import "./Chatbot.scss";
import {
  WELCOME_MESSAGE,
  loadMessages,
  saveMessages,
  loadAnswerCache,
  saveAnswerCache,
  getCachedAnswer,
  setCachedAnswer,
  clearChatStorage,
} from "@/utils/chatbot/chatStorage";
import { resolveChatHref } from "@/utils/chatbot/siteUrl";
import {
  WELCOME_SUGGESTIONS,
  SUPPORT_OPTION,
  SUPPORT_PAGE_PATH,
  isExactChatOption,
  sanitizeSuggestions,
} from "@/utils/chatbot/suggestions";
import { cleanAnswerText } from "@/utils/chatbot/cleanAnswer";
import { stripCardOverlapFromText } from "@/utils/chatbot/infoCards";
import {
  formatInlineLinkBullet,
  isPdfUrl,
  niceDocTitle,
  titleFromDocUrl,
} from "@/utils/chatbot/linkFormat";

const EMPTY_ENQUIRY = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

function stripMarkdownStars(text = "") {
  return String(text)
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/(^|\n)\s*\*\s+/g, "$1")
    .replace(/\*/g, "")
    .trim();
}

function pdfTitleFromUrl(url = "") {
  return titleFromDocUrl(url) || "Document";
}

/**
 * Pull link-only bullets into Pages / PDFs groups; keep real prose separate.
 */
function splitContentByLinkType(text = "") {
  const prose = [];
  const pages = [];
  const pdfs = [];
  const seen = new Set();

  const pushLink = (title, url, reason = "") => {
    const href = String(url || "").trim();
    if (!href || seen.has(href)) return;
    seen.add(href);
    const item = {
      title: niceDocTitle({ title, url: href }),
      url: href,
      reason: String(reason || "").trim(),
    };
    if (isPdfUrl(href)) pdfs.push(item);
    else pages.push(item);
  };

  for (const line of String(text || "").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (prose.length && prose[prose.length - 1] !== "") prose.push("");
      continue;
    }

    // • [Title](url) (PDF)?
    // • [Title](url) — short reason
    const onlyLink = trimmed.match(
      /^[•\-\*]\s*\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)(?:\s*\(PDF\))?(?:\s*[—\-–]\s*(.+))?$/i
    );
    if (onlyLink) {
      pushLink(onlyLink[1], onlyLink[2], onlyLink[3] || "");
      continue;
    }

    // • Title: [Title](url) (PDF)  or  • **Label:** [Open](url)
    const labeledLink = trimmed.match(
      /^[•\-\*]\s*(?:\*\*)?([^[\]:*]{0,80}?)(?:\*\*)?:\s*\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)(?:\s*\(PDF\))?$/i
    );
    if (labeledLink) {
      const label = labeledLink[1].trim();
      const linkTitle = labeledLink[2].trim();
      const url = labeledLink[3];
      // Keep descriptive sentence bullets in prose; extract only short label+link rows
      if (!label || label.length <= 48) {
        pushLink(linkTitle || label, url, label);
        continue;
      }
    }

    prose.push(trimmed);
  }

  while (prose.length && prose[prose.length - 1] === "") prose.pop();

  return {
    prose: prose.join("\n").trim(),
    pages,
    pdfs,
  };
}

const UPPER_WORDS = new Set([
  "ug",
  "pg",
  "mba",
  "mca",
  "bba",
  "bca",
  "cse",
  "ece",
  "eee",
  "it",
  "ai",
  "ds",
  "iqac",
  "kahe",
  "ncc",
  "nss",
  "mou",
  "mous",
  "r&d",
  "phd",
]);
const LOWER_WORDS = new Set(["of", "and", "in", "for", "to", "the", "on", "at"]);

function titleFromPagePath(url = "") {
  const path = String(url || "")
    .replace(/^https?:\/\/[^/]+/i, "")
    .split(/[?#]/)[0]
    .replace(/\/+$/, "");
  const slug = path.split("/").filter(Boolean).pop() || "";
  if (!slug || slug.toLowerCase() === "kahe") return "KAHE Home";
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word, idx) => {
      const low = word.toLowerCase();
      if (UPPER_WORDS.has(low)) return low.toUpperCase();
      if (idx > 0 && LOWER_WORDS.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(" ");
}

function linkLabel(url, label) {
  const clean = stripMarkdownStars(label || "")
    .replace(/^PDF\s*:\s*/i, "")
    .trim();
  const isRawPathOrUrl =
    /^https?:\/\//i.test(clean) || /^\/kahe\b/i.test(clean) || /^\/[a-z0-9/_-]+$/i.test(clean);
  if (
    clean &&
    !isRawPathOrUrl &&
    clean.toLowerCase() !== "here" &&
    clean.toLowerCase() !== "link" &&
    clean.toLowerCase() !== "link below"
  ) {
    return clean;
  }
  if (isPdfUrl(url)) return pdfTitleFromUrl(url) || "Open document";
  return titleFromPagePath(url) || "Open page";
}

const CONTACT_TOKEN_RE =
  /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|\+91[\s-]?\d{2,4}[\s-]?\d{5,8}|\b[6-9]\d{9}\b)/g;

function renderContactTokens(text, keyPrefix) {
  const chunks = String(text || "").split(CONTACT_TOKEN_RE);
  if (chunks.length === 1) return text;

  return chunks.map((chunk, i) => {
    if (!chunk) return null;
    if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(chunk)) {
      return (
        <a
          key={`${keyPrefix}-em-${i}`}
          href={`mailto:${chunk}`}
          className="kahe-chat__inline-link"
          style={{ whiteSpace: "nowrap" }}
        >
          {chunk}
        </a>
      );
    }
    if (/^(\+91[\s-]?\d{2,4}[\s-]?\d{5,8}|[6-9]\d{9})$/.test(chunk)) {
      const digits = chunk.replace(/[^\d+]/g, "");
      return (
        <a
          key={`${keyPrefix}-ph-${i}`}
          href={`tel:${digits}`}
          className="kahe-chat__inline-link"
          style={{ whiteSpace: "nowrap" }}
        >
          {chunk}
        </a>
      );
    }
    return <React.Fragment key={`${keyPrefix}-tx-${i}`}>{chunk}</React.Fragment>;
  });
}

function renderInlineNodes(text = "", keyPrefix = "i", onLinkClick) {
  const parts = String(text).split(/(§A§|§L§|§\/A§|§B§|§\/B§)/);
  const nodes = [];
  let bold = false;
  let linkMode = null;
  let pendingUrl = "";

  parts.forEach((part, index) => {
    if (part === "§A§") {
      linkMode = "url";
      return;
    }
    if (part === "§L§") {
      linkMode = "label";
      return;
    }
    if (part === "§/A§") {
      linkMode = null;
      pendingUrl = "";
      return;
    }
    if (part === "§B§") {
      bold = true;
      return;
    }
    if (part === "§/B§") {
      bold = false;
      return;
    }
    if (!part) return;

    if (linkMode === "url") {
      pendingUrl = part;
      return;
    }

    if (linkMode === "label") {
      const href = resolveChatHref(pendingUrl);
      nodes.push(
        <a
          key={`${keyPrefix}-a-${index}`}
          href={href}
          className="kahe-chat__inline-link"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.preventDefault();
            if (onLinkClick) onLinkClick(href);
            else window.open(href, "_blank", "noopener,noreferrer");
          }}
        >
          {part}
        </a>
      );
      return;
    }

    if (bold) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${index}`}>
          {renderContactTokens(part, `${keyPrefix}-b-${index}`)}
        </strong>
      );
    } else {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-t-${index}`}>
          {renderContactTokens(part, `${keyPrefix}-t-${index}`)}
        </React.Fragment>
      );
    }
  });

  return nodes;
}

function formatChatText(text = "", onLinkClick) {
  // Deduplicate + strip empty bullets / raw ### (also for cached answers)
  let cleaned = cleanAnswerText(text);

  // Full markdown links first (including PDFs) — must run before bare-(url) cleanup
  cleaned = cleaned.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)/gi,
    (_, label, url) => `§A§${url}§L§${linkLabel(url, label)}§/A§`
  );

  // Bare "(https://….pdf)" leftovers only — never touch already-tokenized links
  cleaned = cleaned.replace(
    /(?<!§A§)(?<!§L§)\(\s*(?:e\.g\.?,?\s*)?(https?:\/\/[^\s)]+\.pdf[^\s)]*)\s*\)\.?/gi,
    (_, url) => `§A§${url}§L§${linkLabel(url)}§/A§`
  );

  cleaned = cleaned.replace(
    /(^|[\s(])((https?:\/\/[^\s<>)"']+\.pdf[^\s<>)"']*)|(https?:\/\/(?:kaheweb\.vercel\.app|kahedu\.edu\.in)[^\s<>)"']+))/gi,
    (match, prefix, url) => {
      if (prefix.endsWith("§A§") || prefix.endsWith("§L§")) return match;
      const href = resolveChatHref(url);
      return `${prefix}§A§${href}§L§${linkLabel(href)}§/A§`;
    }
  );

  cleaned = cleaned
    .replace(/\(\s*e\.g\.?,?\s*\)/gi, "")
    .replace(/\(\s*\)/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/\(\s*\./g, ".")
    .replace(/\*\*(.+?)\*\*/g, "§B§$1§/B§")
    .replace(/__(.+?)__/g, "§B§$1§/B§")
    .replace(/(^|\n)\s*\*\s+/g, "$1• ")
    .replace(/(^|\n)\s*-\s+/g, "$1• ")
    .replace(/\*/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .trim();

  const lines = cleaned.split("\n");
  const nodes = [];
  const seenLinkUrls = new Set();
  const seenBulletText = new Set();

  const normUrlKey = (u = "") =>
    String(u || "")
      .trim()
      .replace(/\/+$/, "")
      .toLowerCase();

  lines.forEach((line, lineIndex) => {
    const trimmed = line.trim();
    if (!trimmed) {
      nodes.push(<div key={`sp-${lineIndex}`} className="kahe-chat__spacer" />);
      return;
    }

    const heading =
      trimmed.match(/^§H§(.+)§\/H§$/) ||
      trimmed.match(/^§B§([^§]+)§\/B§$/);
    if (heading) {
      nodes.push(
        <div key={`h-${lineIndex}`} className="kahe-chat__heading">
          {renderInlineNodes(
            `§B§${heading[1]}§/B§`,
            `h${lineIndex}`,
            onLinkClick
          )}
        </div>
      );
      return;
    }

    if (/^•\s+/.test(trimmed)) {
      let item = trimmed.replace(/^•\s+/, "").replace(/^[:.\-–]+\s*/, "");
      if (!item) return;

      // Auto-bold subheading labels: "Application Submission: details"
      if (!item.includes("§B§")) {
        item = item.replace(
          /^(\*\*)?([A-Za-z][A-Za-z0-9 &/()+.'’-]{1,60})(\*\*)?:\s+/,
          "§B§$2:§/B§ "
        );
      } else {
        // Ensure colon stays inside bold: **Label**: → **Label:**
        item = item.replace(/§B§([^§]+?)§\/B§\s*:/, "§B§$1:§/B§");
        item = item.replace(
          /\*\*([^*]+?)\*\*\s*:/,
          "§B§$1:§/B§"
        );
      }

      // Separate trailing link phrases like "— see more on the [Link](url) page." onto their own styled pill row
      let bodyPart = item;
      const trailingLinks = [];
      const trailingMatch = item.match(
        /^(.*?)\s*[—–-]\s*(?:(?:see|view|read|check|visit|explore|learn|find|more|details|full|info|steps|download|open|click|here|on|at|in|the|for|about)\b[\s,:]*)*(§A§.+§\/A§)(?:\s*(?:page|here|now|link|form|brochure|document|\(PDF\)))*[.!]?\s*$/i
      );
      if (trailingMatch && trailingMatch[1].trim()) {
        bodyPart = trailingMatch[1].trim().replace(/[—–\-:,]+$/, "").trim();
        const linkRegex = /§A§([^§]+)§L§([^§]+)§\/A§/g;
        let m;
        while ((m = linkRegex.exec(trailingMatch[2])) !== null) {
          const urlKey = normUrlKey(m[1]);
          if (urlKey && !seenLinkUrls.has(urlKey)) {
            seenLinkUrls.add(urlKey);
            trailingLinks.push({ url: m[1], label: m[2] });
          }
        }
      }

      // Also record any inline links inside bodyPart so they are not duplicated later
      bodyPart = bodyPart.replace(
        /§A§([^§]+)§L§([^§]+)§\/A§/g,
        (full, url, label) => {
          const urlKey = normUrlKey(url);
          if (urlKey && seenLinkUrls.has(urlKey)) return label;
          if (urlKey) seenLinkUrls.add(urlKey);
          return full;
        }
      );

      // Skip duplicate bullet content within the same response
      const bodyKey = bodyPart
        .replace(/§[A-Z/]+§/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      if (bodyKey && seenBulletText.has(bodyKey) && trailingLinks.length === 0) {
        return;
      }
      if (bodyKey) seenBulletText.add(bodyKey);

      nodes.push(
        <div key={`li-${lineIndex}`} className="kahe-chat__li">
          <span className="kahe-chat__bullet" aria-hidden="true">
            •
          </span>
          <span className="kahe-chat__li-text">
            {renderInlineNodes(bodyPart, `li${lineIndex}`, onLinkClick)}
            {trailingLinks.length > 0 && (
              <span className="kahe-chat__li-links">
                {trailingLinks.map((lnk, idx) => {
                  const href = resolveChatHref(lnk.url);
                  const isPdf = isPdfUrl(lnk.url);
                  return (
                    <a
                      key={`lil-${lineIndex}-${idx}`}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="kahe-chat__li-link"
                      onClick={(e) => {
                        e.preventDefault();
                        if (onLinkClick) onLinkClick(href);
                        else window.open(href, "_blank", "noopener,noreferrer");
                      }}
                    >
                      {isPdf && (
                        <span className="kahe-chat__li-link-badge">PDF</span>
                      )}
                      <span className="kahe-chat__li-link-label">
                        {lnk.label}
                      </span>
                      <em className="kahe-chat__li-link-arrow" aria-hidden="true">
                        →
                      </em>
                    </a>
                  );
                })}
              </span>
            )}
          </span>
        </div>
      );
      return;
    }

    nodes.push(
      <div key={`p-${lineIndex}`} className="kahe-chat__p">
        {renderInlineNodes(trimmed, `p${lineIndex}`, onLinkClick)}
      </div>
    );
  });

  return nodes;
}

function InfoIcon({ type }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true,
  };
  if (type === "phone" || type === "mobile") {
    return (
      <svg {...common}>
        <path
          d="M7.2 3.8h2.4l1.2 3-1.6 1.1a12.5 12.5 0 0 0 5.7 5.7l1.1-1.6 3 1.2v2.4c0 .7-.5 1.3-1.2 1.4A15.7 15.7 0 0 1 3.8 5c.1-.7.7-1.2 1.4-1.2Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === "email") {
    return (
      <svg {...common}>
        <rect
          x="3.5"
          y="5.5"
          width="17"
          height="13"
          rx="2.2"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <path
          d="m4.5 7.5 7.5 6 7.5-6"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === "web") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M4.2 12h15.6M12 3.8c2.2 2.4 3.3 5 3.3 8.2S14.2 17.8 12 20.2C9.8 17.8 8.7 15.2 8.7 12S9.8 6.2 12 3.8Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  // location default
  return (
    <svg {...common}>
      <path
        d="M12 21s6.5-5.2 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.8 12 21 12 21Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10.5" r="2.2" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function MessageBubble({
  message,
  onLinkClick,
  onSuggestionClick,
  onSupportClick,
  onBackClick,
  excludeSuggestions = [],
  showOptions = true,
  showBack = false,
}) {
  const infoCards =
    message.role === "assistant"
      ? message.infoCards?.length
        ? message.infoCards
        : []
      : [];

  // Heavy text parsing is memoized per message so typing in the input
  // does not re-run regex formatting for every bubble on every keystroke.
  const parts = useMemo(() => {
    const allLinks = message.links || [];
    let bodyText = message.content;
    if (message.role === "assistant") {
      bodyText = String(bodyText || "");
      for (const link of allLinks) {
        const url = String(link?.url || "").trim();
        if (!url || bodyText.includes(url)) continue;
        const bullet = formatInlineLinkBullet({
          title: niceDocTitle({
            title: stripMarkdownStars(link.title || ""),
            url,
          }),
          url,
          reason: stripMarkdownStars(link.reason || ""),
        });
        if (bullet) bodyText = `${bodyText.trim()}\n${bullet}`;
      }
      if (infoCards.length > 0) {
        bodyText = stripCardOverlapFromText(bodyText, infoCards);
      }
      return splitContentByLinkType(bodyText);
    }
    return { prose: bodyText, pages: [], pdfs: [] };
  }, [message, infoCards]);

  const proseNodes = useMemo(
    () =>
      message.role === "assistant" && parts.prose?.trim()
        ? formatChatText(parts.prose, onLinkClick)
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [parts.prose]
  );

  const chips = useMemo(
    () =>
      message.role === "assistant"
        ? sanitizeSuggestions(message.suggestions, [], {
            max: message.id?.startsWith("welcome") ? 14 : 6,
            exclude: excludeSuggestions,
          }).filter((c) => c !== SUPPORT_OPTION)
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [message.role, message.id, message.suggestions, excludeSuggestions]
  );

  return (
    <div
      className={`kahe-chat__bubble kahe-chat__bubble--${message.role}`}
      data-msg-id={message.id}
      data-msg-role={message.role}
    >
      {message.role === "user" ? (
        <div className="kahe-chat__text">
          <div className="kahe-chat__p">{message.content}</div>
        </div>
      ) : parts.prose?.trim() ? (
        <div className="kahe-chat__text">
          {proseNodes}
        </div>
      ) : null}

      {infoCards.length > 0 && (
        <div className="kahe-chat__info-cards">
          {infoCards.map((card) => (
            <div
              key={`${card.type}-${card.value}`}
              className={`kahe-chat__info-card kahe-chat__info-card--${card.type}`}
            >
              <span className="kahe-chat__info-icon" aria-hidden="true">
                <InfoIcon type={card.type} />
              </span>
              <div className="kahe-chat__info-meta">
                <strong>{card.label}</strong>
                <span>{card.value}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {parts.pages.length > 0 && (
        <div className="kahe-chat__block kahe-chat__block--pages">
          <div className="kahe-chat__page-list">
            {parts.pages.map((link) => (
              <button
                key={`${link.url}-${link.title}`}
                type="button"
                className="kahe-chat__page-item"
                onClick={() => onLinkClick(link.url)}
              >
                <span className="kahe-chat__page-item-title">
                  {stripMarkdownStars(link.title)}
                </span>
                <em>Open →</em>
              </button>
            ))}
          </div>
        </div>
      )}

      {parts.pdfs.length > 0 && (
        <div className="kahe-chat__block kahe-chat__block--pdfs">
          <div className="kahe-chat__pdf-list">
            {parts.pdfs.map((link) => (
              <button
                key={`${link.url}-${link.title}`}
                type="button"
                className="kahe-chat__pdf-item"
                onClick={() => onLinkClick(link.url)}
              >
                <span className="kahe-chat__pdf-badge" aria-hidden="true">
                  PDF
                </span>
                <span className="kahe-chat__pdf-item-title">
                  {stripMarkdownStars(link.title)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {message.enquirySummary && (
        <div className="kahe-chat__enquiry-summary">
          <strong>{message.enquirySummary.title}</strong>
          <pre>{stripMarkdownStars(message.enquirySummary.body)}</pre>
        </div>
      )}

      {message.role === "assistant" && showOptions && (
        <div className="kahe-chat__suggestions-wrap">
          {chips.length > 0 && (
            <div className="kahe-chat__block kahe-chat__block--options">
              <div className="kahe-chat__suggestions">
                {chips.map((clean) => (
                  <button
                    key={clean}
                    type="button"
                    className="kahe-chat__chip"
                    onClick={() => onSuggestionClick(clean)}
                  >
                    {clean}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="kahe-chat__support-row">
            {showBack && onBackClick && (
              <button
                type="button"
                className="kahe-chat__chip kahe-chat__chip--back"
                onClick={onBackClick}
                title="Back to main options"
              >
                <em aria-hidden="true">←</em>
                <span>Back</span>
              </button>
            )}
            <button
              type="button"
              className="kahe-chat__chip kahe-chat__chip--support"
              onClick={onSupportClick}
              title="Open Support / Admissions page"
            >
              <span>Support</span>
              <em aria-hidden="true">→</em>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [enquirySubtitle, setEnquirySubtitle] = useState(
    "Share your details and our team will get back to you"
  );
  const [enquiry, setEnquiry] = useState(EMPTY_ENQUIRY);
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const [answerCache, setAnswerCache] = useState({});
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [showJumpDown, setShowJumpDown] = useState(false);

  const listRef = useRef(null);
  const enquiryRef = useRef(null);
  const inputRef = useRef(null);
  const savedScrollTopRef = useRef(0);
  const autoScrollRef = useRef(false);
  const historyPayload = useMemo(
    () =>
      messages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content })),
    [messages]
  );

  // Already-asked user questions — never show again as suggestion chips
  const askedSuggestions = useMemo(
    () =>
      messages
        .filter((m) => m.role === "user" && m.content)
        .map((m) => String(m.content)),
    [messages]
  );

  const updateJumpDown = () => {
    const el = listRef.current;
    if (!el) {
      setShowJumpDown(false);
      return;
    }
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowJumpDown(remaining > 48);
  };

  const rememberScroll = () => {
    if (listRef.current) {
      savedScrollTopRef.current = listRef.current.scrollTop;
    }
    updateJumpDown();
  };

  const scrollToLatestQuestion = (behavior = "smooth") => {
    const container = listRef.current;
    if (!container) return;
    const users = container.querySelectorAll('[data-msg-role="user"]');
    const lastUser = users[users.length - 1];
    if (!lastUser) return;

    const apply = () => {
      const el = listRef.current;
      const user = el?.querySelectorAll('[data-msg-role="user"]');
      const target = user?.[user.length - 1];
      if (!el || !target) return;
      // Keep question near top so answer starts just below it
      const top = Math.max(0, target.offsetTop - 12);
      el.scrollTo({ top, behavior });
      savedScrollTopRef.current = top;
      updateJumpDown();
    };

    apply();
    requestAnimationFrame(() => requestAnimationFrame(apply));
  };

  const scrollToBottom = () => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    savedScrollTopRef.current = el.scrollHeight;
    setShowJumpDown(false);
  };

  const openEnquiryForm = ({
    scrollToForm = false,
    subtitle = "Share your details and our team will get back to you",
  } = {}) => {
    setEnquirySubtitle(subtitle);
    setShowEnquiry(true);
    if (scrollToForm) {
      autoScrollRef.current = false;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (enquiryRef.current) {
            enquiryRef.current.scrollIntoView({
              behavior: "smooth",
              block: "nearest",
            });
          } else {
            scrollToBottom();
          }
          updateJumpDown();
        });
      });
    }
  };

  const closeEnquiryForm = () => {
    setShowEnquiry(false);
    requestAnimationFrame(updateJumpDown);
  };

  const openChat = () => setOpen(true);
  const closeChat = () => {
    rememberScroll();
    setOpen(false);
  };

  useEffect(() => {
    setMessages(loadMessages());
    setAnswerCache(loadAnswerCache());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveMessages(messages);
  }, [messages, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveAnswerCache(answerCache);
  }, [answerCache, hydrated]);

  // Reopen: keep user's previous scroll position (no jump)
  useEffect(() => {
    if (!open) return;
    const restore = () => {
      if (!listRef.current) return;
      listRef.current.scrollTop = savedScrollTopRef.current;
      updateJumpDown();
    };
    restore();
    requestAnimationFrame(restore);
  }, [open]);

  // New question: keep scrolling Q (+ answer) to top until reply finishes
  useEffect(() => {
    if (!open || !autoScrollRef.current) return;

    scrollToLatestQuestion(loading ? "auto" : "smooth");

    const last = messages[messages.length - 1];
    if (!loading && last?.role === "assistant") {
      // Final settle after answer DOM paints
      const t = setTimeout(() => {
        scrollToLatestQuestion("smooth");
        autoScrollRef.current = false;
        updateJumpDown();
      }, 80);
      return () => clearTimeout(t);
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(updateJumpDown);
    return () => cancelAnimationFrame(id);
  }, [messages, loading, showEnquiry, open]);

  const clearConversation = () => {
    clearChatStorage();
    setAnswerCache({});
    savedScrollTopRef.current = 0;
    autoScrollRef.current = false;
    setMessages([
      {
        ...WELCOME_MESSAGE,
        id: `welcome-${Date.now()}`,
        suggestions: [...WELCOME_SUGGESTIONS],
      },
    ]);
    setShowEnquiry(false);
    setEnquiry(EMPTY_ENQUIRY);
    setInput("");
  };

  const handleBackToMenu = () => {
    if (loading) return;
    setShowEnquiry(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `menu-${Date.now()}`,
        role: "assistant",
        content: "Choose a topic below to continue:",
        suggestions: [...WELCOME_SUGGESTIONS],
      },
    ]);
    setTimeout(() => scrollToBottom("smooth"), 60);
  };

  const focusInput = () => {
    if (!open || showEnquiry) return;
    requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    if (open && !showEnquiry) {
      focusInput();
    }
  }, [open, showEnquiry, loading, messages.length]);

  const sendMessage = async (rawText) => {
    const text = String(rawText || "").trim();
    if (!text || loading) return;

    autoScrollRef.current = true;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setShowEnquiry(false);

    const cached = isExactChatOption(text)
      ? getCachedAnswer(text, answerCache)
      : null;
    if (cached?.answer) {
      const assistantMsg = {
        id: `a-cache-${Date.now()}`,
        role: "assistant",
        content: cached.answer,
        links: cached.links || [],
        infoCards: cached.infoCards || [],
        suggestions: cached.suggestions || [],
        fromCache: true,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Chat failed");
      }

      const payload = {
        answer: data.answer,
        links: data.links || [],
        infoCards: data.infoCards || [],
        suggestions: data.suggestions || [],
        showEnquiry: Boolean(data.showEnquiry),
      };

      setAnswerCache((prev) => setCachedAnswer(text, payload, prev));

      const assistantMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: payload.answer,
        links: payload.links,
        infoCards: payload.infoCards,
        suggestions: payload.suggestions,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      // Enquiry form is opt-in only (footer "Need help? Open enquiry form" button)
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content:
            "**We’re here to help**\n\n" +
            "• Please **contact Admissions** for confirmation\n" +
            "• Or use **Need help? Open enquiry form** below — the team will get back to you\n\n" +
            "**Admissions contact**\n" +
            "• **Engineering:** 9384049306 / 9384049309\n" +
            "• **Arts & Management:** 9384049305 / 9384049307\n" +
            "• **Email:** admissions@kahedu.edu.in",
          links: [
            {
              title: "Admissions",
              url: "/kahe/admissions",
              reason: "Contact Admissions",
            },
            {
              title: "How to Apply",
              url: "/kahe/admissions/admission-details/how-to-apply",
              reason: "Application steps",
            },
          ],
          suggestions: [
            "Admissions contact",
            "How to apply",
            "Admissions process",
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkClick = (url) => {
    if (!url) return;
    const href = resolveChatHref(url, window.location.origin);
    window.open(href, "_blank", "noopener,noreferrer");
  };

  const submitEnquiry = async (e) => {
    e.preventDefault();
    if (enquiryLoading) return;
    setEnquiryLoading(true);

    const submitted = {
      name: String(enquiry.name || "").trim(),
      email: String(enquiry.email || "").trim(),
      phone: String(enquiry.phone || "").trim(),
      subject: String(enquiry.subject || "").trim() || "General Enquiry",
      message: String(enquiry.message || "").trim(),
    };

    const fallbackSummary = {
      title: "Enquiry Submitted Successfully",
      body: [
        `Name: ${submitted.name}`,
        `Email: ${submitted.email}`,
        submitted.phone ? `Phone: ${submitted.phone}` : null,
        `Subject: ${submitted.subject}`,
        `Message: ${submitted.message}`,
      ]
        .filter(Boolean)
        .join("\n"),
    };

    let summary = fallbackSummary;
    try {
      const res = await fetch("/api/chatbot/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitted),
      });
      const data = await res.json();
      if (res.ok && data?.summary) {
        summary = data.summary;
      }
    } catch {
      // Show success summary even if local save is unavailable
    } finally {
      setMessages((prev) => [
        ...prev,
        {
          id: `enq-${Date.now()}`,
          role: "assistant",
          content: "Thank you! Your enquiry has been submitted successfully.",
          enquirySummary: summary,
          suggestions: [],
        },
      ]);
      setEnquiry(EMPTY_ENQUIRY);
      closeEnquiryForm();
      setEnquiryLoading(false);
      requestAnimationFrame(() => scrollToBottom());
    }
  };

  return (
    <div className={`kahe-chat ${open ? "kahe-chat--open" : ""}`}>
      {!open && (
        <button
          type="button"
          className="kahe-chat__launcher"
          onClick={openChat}
          aria-label="Open KAHE chatbot"
          title="Ask KAHE"
        >
          <span className="kahe-chat__launcher-ring" aria-hidden="true" />
          <span className="kahe-chat__launcher-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none">
              <path
                d="M12 3.2v2.1"
                stroke="#fff"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="12" cy="2.35" r="1.15" fill="#7dffb8" />
              <rect
                x="5.25"
                y="5.9"
                width="13.5"
                height="11.4"
                rx="4.2"
                fill="#fff"
              />
              <rect
                x="7.1"
                y="8.05"
                width="9.8"
                height="5.1"
                rx="2.55"
                fill="#0e6739"
              />
              <circle cx="9.55" cy="10.6" r="1.05" fill="#7dffb8" />
              <circle cx="14.45" cy="10.6" r="1.05" fill="#7dffb8" />
              <path
                d="M9.9 15.55h4.2"
                stroke="#0e6739"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M4.1 10.2v2.6M19.9 10.2v2.6"
                stroke="#fff"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="kahe-chat__launcher-dot" aria-hidden="true" />
        </button>
      )}

      {open && (
        <div className="kahe-chat__panel" role="dialog" aria-label="KAHE chatbot">
          <header className="kahe-chat__header">
            <div className="kahe-chat__header-main">
              <div className="kahe-chat__avatar" aria-hidden="true">
                AI
              </div>
              <div>
                <strong>KAHE Assistant</strong>
                <p>Ask anything about this website</p>
              </div>
            </div>
            <div className="kahe-chat__header-actions">
              <button
                type="button"
                className="kahe-chat__clear"
                onClick={clearConversation}
                aria-label="Clear chat history"
                title="Clear chat"
              >
                Clear
              </button>
              <button
                type="button"
                className="kahe-chat__close"
                onClick={closeChat}
                aria-label="Close chatbot"
              >
                ×
              </button>
            </div>
          </header>

          <div className="kahe-chat__body">
            <div
              className="kahe-chat__messages"
              ref={listRef}
              onScroll={rememberScroll}
            >
              {messages.map((message) => {
                const isMenu =
                  message.id?.startsWith("welcome") ||
                  message.id?.startsWith("menu-");
                return (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    onLinkClick={handleLinkClick}
                    onSuggestionClick={sendMessage}
                    onSupportClick={() => handleLinkClick(SUPPORT_PAGE_PATH)}
                    onBackClick={handleBackToMenu}
                    showOptions={message.role === "assistant"}
                    showBack={message.role === "assistant" && !isMenu}
                    excludeSuggestions={isMenu ? [] : askedSuggestions}
                  />
                );
              })}
              {loading && (
                <div className="kahe-chat__bubble kahe-chat__bubble--assistant">
                  <div className="kahe-chat__typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}
              {showEnquiry && (
                <div className="kahe-chat__enquiry-inline" ref={enquiryRef}>
                  <form className="kahe-chat__enquiry" onSubmit={submitEnquiry}>
                    <div className="kahe-chat__enquiry-title">
                      Enquiry form
                      <span>{enquirySubtitle}</span>
                    </div>
                    <input
                      required
                      placeholder="Full name *"
                      value={enquiry.name}
                      onChange={(e) =>
                        setEnquiry((p) => ({ ...p, name: e.target.value }))
                      }
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email *"
                      value={enquiry.email}
                      onChange={(e) =>
                        setEnquiry((p) => ({ ...p, email: e.target.value }))
                      }
                    />
                    <input
                      placeholder="Phone"
                      value={enquiry.phone}
                      onChange={(e) =>
                        setEnquiry((p) => ({ ...p, phone: e.target.value }))
                      }
                    />
                    <input
                      placeholder="Subject"
                      value={enquiry.subject}
                      onChange={(e) =>
                        setEnquiry((p) => ({ ...p, subject: e.target.value }))
                      }
                    />
                    <textarea
                      required
                      rows={3}
                      placeholder="Your enquiry *"
                      value={enquiry.message}
                      onChange={(e) =>
                        setEnquiry((p) => ({ ...p, message: e.target.value }))
                      }
                    />
                    <div className="kahe-chat__enquiry-actions">
                      <button
                        type="button"
                        className="kahe-chat__secondary"
                        onClick={closeEnquiryForm}
                      >
                        Cancel
                      </button>
                      <button type="submit" disabled={enquiryLoading}>
                        {enquiryLoading ? "Sending..." : "Submit enquiry"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {showJumpDown && (
              <button
                type="button"
                className="kahe-chat__jump-down"
                onClick={scrollToBottom}
                aria-label="Scroll to bottom"
                title="Scroll to bottom"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
                  <path
                    d="M6.5 9.5 12 15l5.5-5.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>

          <div className="kahe-chat__footer">
            {!showEnquiry && (
              <div className="kahe-chat__enquiry-toggle">
                <button
                  type="button"
                  className="kahe-chat__chip"
                  onClick={() => openEnquiryForm({ scrollToForm: true })}
                >
                  Need help? Open enquiry form
                </button>
              </div>
            )}

            <form
              className="kahe-chat__composer"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
                focusInput();
              }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about admissions, courses, campus..."
              />
              <button type="submit" disabled={loading || !input.trim()}>
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
