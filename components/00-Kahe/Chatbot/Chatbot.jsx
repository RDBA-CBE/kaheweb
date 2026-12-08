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
  sanitizeSuggestions,
} from "@/utils/chatbot/suggestions";
import {
  cleanAnswerText,
  stripDuplicateInlineLinks,
} from "@/utils/chatbot/cleanAnswer";
import { stripCardOverlapFromText } from "@/utils/chatbot/infoCards";

const EMPTY_ENQUIRY = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

function formatLinkHint(url = "") {
  if (/^https?:\/\//i.test(url)) return "Open document";
  const parts = String(url).split("/").filter(Boolean);
  if (parts.length <= 2) return "Open page";
  return parts
    .slice(-2)
    .join(" / ")
    .replace(/-/g, " ");
}

function stripMarkdownStars(text = "") {
  return String(text)
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/(^|\n)\s*\*\s+/g, "$1")
    .replace(/\*/g, "")
    .trim();
}

function isPdfUrl(url = "") {
  return /\.pdf(\?|#|$)/i.test(url) || /wp-content\/uploads/i.test(url);
}

function pdfTitleFromUrl(url = "") {
  try {
    return decodeURIComponent(url.split("/").pop() || "Document")
      .replace(/[-_]+/g, " ")
      .replace(/\.pdf$/i, "")
      .trim();
  } catch {
    return "Document";
  }
}

function linkLabel(url, label) {
  const clean = stripMarkdownStars(label || "")
    .replace(/^PDF\s*:\s*/i, "")
    .trim();
  if (
    clean &&
    !/^https?:\/\//i.test(clean) &&
    clean.toLowerCase() !== "here" &&
    clean.toLowerCase() !== "link" &&
    clean.toLowerCase() !== "link below"
  ) {
    return clean;
  }
  if (isPdfUrl(url)) return pdfTitleFromUrl(url) || "Open document";
  return clean || "Open link";
}

function renderPdfCard(url, label, key, onLinkClick) {
  const href = resolveChatHref(url);
  return (
    <a
      key={key}
      href={href}
      className="kahe-chat__pdf-card"
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        e.preventDefault();
        if (onLinkClick) onLinkClick(href);
        else window.open(href, "_blank", "noopener,noreferrer");
      }}
    >
      <span className="kahe-chat__pdf-badge" aria-hidden="true">
        PDF
      </span>
      <span className="kahe-chat__pdf-meta">
        <span className="kahe-chat__pdf-name">{label}</span>
        <span className="kahe-chat__pdf-action">Open in new tab</span>
      </span>
    </a>
  );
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
      nodes.push(<strong key={`${keyPrefix}-b-${index}`}>{part}</strong>);
    } else {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-t-${index}`}>{part}</React.Fragment>
      );
    }
  });

  return nodes;
}

function formatChatText(text = "", onLinkClick) {
  const collectedPdfs = [];
  const pushPdf = (url, label) => {
    if (!url || collectedPdfs.some((p) => p.url === url)) return;
    collectedPdfs.push({ url, label: linkLabel(url, label) });
  };

  // Deduplicate + strip empty bullets / raw ### (also for cached answers)
  let cleaned = cleanAnswerText(text);

  cleaned = cleaned.replace(
    /\(\s*(?:e\.g\.?,?\s*)?(https?:\/\/[^\s)]+\.pdf[^\s)]*)\s*\)\.?/gi,
    (_, url) => {
      pushPdf(url);
      return "";
    }
  );

  cleaned = cleaned.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)/gi,
    (_, label, url) => {
      if (isPdfUrl(url)) {
        pushPdf(url, label);
        return "";
      }
      return `§A§${url}§L§${linkLabel(url, label)}§/A§`;
    }
  );

  cleaned = cleaned.replace(
    /(^|[\s(])((https?:\/\/[^\s<>)"']+\.pdf[^\s<>)"']*)|(https?:\/\/(?:kaheweb\.vercel\.app|kahedu\.edu\.in)[^\s<>)"']+))/gi,
    (match, prefix, url) => {
      if (isPdfUrl(url)) {
        pushPdf(url);
        return prefix === "(" ? "(" : prefix.replace(/\s+$/, " ");
      }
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

      nodes.push(
        <div key={`li-${lineIndex}`} className="kahe-chat__li">
          <span className="kahe-chat__bullet" aria-hidden="true">
            •
          </span>
          <span className="kahe-chat__li-text">
            {renderInlineNodes(item, `li${lineIndex}`, onLinkClick)}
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

  collectedPdfs.forEach((pdf, i) => {
    nodes.push(
      renderPdfCard(pdf.url, pdf.label, `pdf-inline-${i}`, onLinkClick)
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
  excludeSuggestions = [],
}) {
  const infoCards =
    message.role === "assistant"
      ? message.infoCards?.length
        ? message.infoCards
        : []
      : [];
  let bodyText = message.content;
  if (message.role === "assistant") {
    bodyText = stripDuplicateInlineLinks(bodyText, message.links || []);
    if (infoCards.length > 0) {
      bodyText = stripCardOverlapFromText(bodyText, infoCards);
    }
  }

  return (
    <div
      className={`kahe-chat__bubble kahe-chat__bubble--${message.role}`}
      data-msg-id={message.id}
      data-msg-role={message.role}
    >
      {bodyText?.trim() ? (
        <div className="kahe-chat__text">
          {formatChatText(bodyText, onLinkClick)}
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

      {message.links?.length > 0 && (
        <div className="kahe-chat__links">
          {message.links.map((link) => {
            const pdf = isPdfUrl(link.url);
            if (pdf) {
              return (
                <button
                  key={`${link.url}-${link.title}`}
                  type="button"
                  className="kahe-chat__pdf-card"
                  onClick={() => onLinkClick(link.url)}
                  title={stripMarkdownStars(link.reason || link.title)}
                >
                  <span className="kahe-chat__pdf-badge" aria-hidden="true">
                    PDF
                  </span>
                  <span className="kahe-chat__pdf-meta">
                    <span className="kahe-chat__pdf-name">
                      {stripMarkdownStars(link.title).replace(/^PDF\s*:\s*/i, "") ||
                        pdfTitleFromUrl(link.url)}
                    </span>
                    <span className="kahe-chat__pdf-action">
                      {stripMarkdownStars(link.reason) || "Open in new tab"}
                    </span>
                  </span>
                </button>
              );
            }
            return (
              <button
                key={`${link.url}-${link.title}`}
                type="button"
                className="kahe-chat__link"
                onClick={() => onLinkClick(link.url)}
                title={stripMarkdownStars(link.reason || link.title)}
              >
                <div className="kahe-chat__link-row">
                  <span>{stripMarkdownStars(link.title)}</span>
                  <em>Open →</em>
                </div>
                {(link.reason || link.url) && (
                  <small>
                    {stripMarkdownStars(
                      link.reason || formatLinkHint(link.url)
                    )}
                  </small>
                )}
              </button>
            );
          })}
        </div>
      )}

      {message.enquirySummary && (
        <div className="kahe-chat__enquiry-summary">
          <strong>{message.enquirySummary.title}</strong>
          <pre>{stripMarkdownStars(message.enquirySummary.body)}</pre>
        </div>
      )}

      {message.role === "assistant" &&
        (() => {
          const chips = sanitizeSuggestions(message.suggestions, [], {
            max: message.id?.startsWith("welcome") ? 14 : 6,
            exclude: excludeSuggestions,
          }).filter((c) => c !== SUPPORT_OPTION);
          return (
            <div className="kahe-chat__suggestions-wrap">
              {chips.length > 0 && (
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
              )}
              <div className="kahe-chat__support-row">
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
          );
        })()}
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

    const cached = getCachedAnswer(text, answerCache);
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
      if (cached.showEnquiry) {
        const hasInfo =
          Boolean(cached.links?.length) || Boolean(cached.infoCards?.length);
        openEnquiryForm({
          scrollToForm: false,
          subtitle: hasInfo
            ? "Need more details? Submit an enquiry below"
            : "Couldn’t find exact details on the site — share your query below",
        });
        setEnquiry((prev) => ({
          ...prev,
          subject: text.slice(0, 80),
          message: text,
        }));
      }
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
      if (payload.showEnquiry) {
        const hasInfo =
          Boolean(payload.links?.length) || Boolean(payload.infoCards?.length);
        openEnquiryForm({
          scrollToForm: false,
          subtitle: hasInfo
            ? "Need more details? Submit an enquiry below"
            : "Couldn’t find exact details on the site — share your query below",
        });
        setEnquiry((prev) => ({
          ...prev,
          subject: text.slice(0, 80),
          message: text,
        }));
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content:
            "**Details not available right now**\n\n" +
            "• This exact point is not loading from the website assistant\n" +
            "• Please **contact Admissions** for confirmation\n" +
            "• For further details, **submit the enquiry form** below\n\n" +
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
      openEnquiryForm({
        scrollToForm: false,
        subtitle:
          "For further details, submit the enquiry form — our admissions team will respond",
      });
      setEnquiry((prev) => ({
        ...prev,
        subject: prev.subject || text.slice(0, 80),
        message: prev.message || text,
      }));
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

    try {
      const res = await fetch("/api/chatbot/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiry),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Enquiry failed");

      setMessages((prev) => [
        ...prev,
        {
          id: `enq-${Date.now()}`,
          role: "assistant",
          content:
            "Thanks! Your enquiry was received. Here is a copy of what you submitted:",
          enquirySummary: data.summary,
        },
      ]);
      setEnquiry(EMPTY_ENQUIRY);
      closeEnquiryForm();
      requestAnimationFrame(() => scrollToBottom());
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `enq-err-${Date.now()}`,
          role: "assistant",
          content:
            error?.message ||
            "Could not submit enquiry. Please try again in a moment.",
        },
      ]);
    } finally {
      setEnquiryLoading(false);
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
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onLinkClick={handleLinkClick}
                  onSuggestionClick={sendMessage}
                  onSupportClick={() => handleLinkClick(SUPPORT_PAGE_PATH)}
                  excludeSuggestions={
                    message.id?.startsWith("welcome") ? [] : askedSuggestions
                  }
                />
              ))}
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
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about admissions, courses, campus..."
                disabled={loading}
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
