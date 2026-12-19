import React from "react";
import { split } from "sentence-splitter";

export const removeShortcodes = (content) => {
  if (!content) return "";
  return content.replace(/\[\/?[^\]]+\]/g, "");
};

export const truncateText = (text = "", maxLength = 100) => {
  if (typeof text !== "string") return "";
  return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
};

export const isPdfUrl = (url = "") =>
  /\.pdf(\?|#|$)/i.test(String(url || "").trim());

export const getLinkTarget = (url = "", target, fallback) => {
  if (target === "__blank" || target === "blank") return "_blank";
  if (target) return target;
  if (isPdfUrl(url)) return "_blank";
  return fallback;
};

export const isExternalUrl = (url = "") =>
  /^(https?:)?\/\//i.test(String(url || "").trim());

/**
 * Builds inline image and container styles when width, height, or object-fit are specified in JSON.
 */
export const getCustomImageStyle = (item = {}) => {
  const width = item?.imageWidth;
  const height = item?.imageHeight;
  const objectFit = item?.imageObjectFit || item?.objectFit;
  const background = item?.imageBackground;

  if (!width && !height && !objectFit && !background) {
    return { hasImageStyles: false, imgStyle: undefined, wrapperStyle: undefined };
  }

  return {
    hasImageStyles: true,
    imgStyle: {
      ...(width ? { width } : {}),
      ...(height ? { height } : {}),
      ...(objectFit ? { objectFit } : {}),
      ...(background ? { background } : {}),
      maxWidth: "100%",
    },
    wrapperStyle: {
      maxHeight: "none",
      ...(width ? { flex: "0 0 auto" } : {}),
    },
  };
};

export const formatSidebarLink = (link = "") => {
  const trimmed = String(link || "").trim();
  if (!trimmed || trimmed === "#" || trimmed === "/#") return "#";
  if (isExternalUrl(trimmed)) return trimmed;
  return `/${trimmed.replace(/^\/+/, "")}`;
};

export const isSidebarPathActive = (currentPath = "", link = "") => {
  const trimmed = String(link || "").trim();
  if (!trimmed || trimmed === "#" || trimmed === "/#" || isExternalUrl(trimmed)) {
    return false;
  }
  const normalize = (path = "") => path.replace(/\/+$/, "");
  return normalize(currentPath) === normalize(formatSidebarLink(trimmed));
};

const SPECIALIZATION_ACTIVE_MENU = {
  "Department of Cyber Security": "cyber",
  "Department of Cognitive Systems": "cognitive",
  "Department of Commerce with Computer Applications": "bcomCA",
  "Department of Commerce with IT": "bcomIT",
  "Department of Professional Accounting": "bcomPA",
  "Department of Business Process Services": "bcomBPS",
  "Department of Business Process Service": "bcomBPS",
  "Department of International Accounting and Finance": "bcomIAF",
  "Department of Financial Analytics": "bcomFA",
};

export const syncDepartmentActiveMenu = (title = "", link = "") => {
  if (typeof window === "undefined") return;
  const isSharedDeptLink =
    link.includes("department-of-computer-technology") ||
    link.includes("department-of-commerce");
  if (!isSharedDeptLink) return;

  const activeKey = SPECIALIZATION_ACTIVE_MENU[title];
  if (activeKey) {
    localStorage.setItem("activeMenu", activeKey);
  } else {
    localStorage.removeItem("activeMenu");
  }
  window.dispatchEvent(new Event("activeMenuChanged"));
};

export const navigateBackWithFallback = (
  router,
  breadcrumbItems = [],
  fallbackPath = "/academics"
) => {
  const parentCrumb = [...(breadcrumbItems || [])]
    .reverse()
    .find((item) => item?.href);

  if (parentCrumb?.href) {
    router.push(formatSidebarLink(parentCrumb.href));
    return;
  }

  if (typeof window !== "undefined" && window.history.length > 1) {
    window.history.back();
    return;
  }

  router.push(fallbackPath);
};

export const FirstLetterUp = (text = "") => {
  return text || "";
};


// export const FirstLetterUp = (text = "") => {
//   console.log("text", text);

//   return (
//     text
//       .toLowerCase()
//       // Capitalize first letter of each word
//       .replace(/\b\w/g, (c) => c.toUpperCase())
//       // Preserve acronyms inside brackets
//       .replace(/\(([^)]+)\)/g, (_, v) => `(${v.toUpperCase()})`)
//   );
// };

// export const FirstLetterUp = (text = "") => {
//   const ROMAN_REGEX =
//     /^(?=[MDCLXVI])M{0,4}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/i;

//   // 🔒 Whitelist real acronyms
//   const ACRONYMS = ["CIA", "API", "HTML", "CSS", "JS", ];

//   return text
//     .split("-")
//     .map(word => {
//       const upper = word.toUpperCase();

//       // Roman numerals → keep caps
//       if (ROMAN_REGEX.test(upper)) {
//         return upper;
//       }

//       // Known acronyms → keep caps
//       if (ACRONYMS.includes(upper)) {
//         return upper;
//       }

//       // Everything else → Title Case
//       return upper.charAt(0) + upper.slice(1).toLowerCase();
//     })
//     .join("-");
// };


// export const splitChar = (
//   html = "",
//   maxLength = 500,
//   tagClasses = {}
// ) => {
//   if (!html) return null;

//   // Check if we're in a browser environment
//   if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
//     // Fallback for server-side rendering - return same structure as client
//     return <div dangerouslySetInnerHTML={{ __html: html }} />;
//   }

//   try {
//     const parser = new DOMParser();
//     const doc = parser.parseFromString(html, "text/html");

//     // Keep original tags instead of converting to span
//     const processNode = (node, key) => {
//       /* ---------------- TEXT NODE ---------------- */
//       if (node.nodeType === 3) { // Use number instead of Node.TEXT_NODE
//         let text = node.textContent;
//         if (!text?.trim()) return null;

//         // Space fix after tags
//         if (
//           node.previousSibling &&
//           node.previousSibling.nodeType === 1 && // Use number instead of Node.ELEMENT_NODE
//           !text.startsWith(" ")
//         ) {
//           text = " " + text;
//         }

//         // For short text, don't split
//         if (text.length <= maxLength) {
//           return React.createElement('span', { key }, text);
//         }

//         const sentenceNodes = split(text);

//         const sentenceTexts = sentenceNodes
//           .filter((n) => n.type === "Sentence")
//           .map((n) => {
//             const txt = n.raw?.trim() || '';
//             if (txt.length === 1) return txt;
//             return txt.match(/[.!?]$/) ? txt : txt + " ";
//           });

//         let current = "";
//         const blocks = [];

//         sentenceTexts.forEach((sentence) => {
//           if ((current + sentence).length > maxLength) {
//             if (current) blocks.push(current);
//             current = sentence;
//           } else {
//             current += sentence;
//           }
//         });

//         if (current) blocks.push(current);

//         return blocks.map((block, i) =>
//           React.createElement('span', { key: `${key}-text-${i}` }, block)
//         );
//       }

//       /* ---------------- ELEMENT NODE ---------------- */
//       if (node.nodeType === 1) { // Use number instead of Node.ELEMENT_NODE
//         const originalTag = node.tagName?.toLowerCase() || 'div';
        
//         // Keep original tag
//         const Tag = originalTag;

//         return React.createElement(
//           Tag,
//           {
//             key,
//             className: tagClasses?.[originalTag] || undefined,
//           },
//           Array.from(node.childNodes || []).map((child, i) =>
//             processNode(child, `${key}-${i}`)
//           )
//         );
//       }

//       return null;
//     };

//     return React.createElement(
//       'div',
//       null,
//       Array.from(doc.body?.childNodes || []).map((node, i) =>
//         processNode(node, `root-${i}`)
//       )
//     );
//   } catch (error) {
//     // Fallback if parsing fails
//     console.warn('splitChar parsing failed:', error);
//     return React.createElement('div', {
//       dangerouslySetInnerHTML: { __html: html }
//     });
//   }
// };



export const splitChar = (text = "", maxLength = 500) => {
  if (!text) return null;

  // Use sentence-splitter which handles abbreviations better
  const sentenceNodes = split(text);

  // Filter out non-sentence nodes and get sentence text
  const sentenceTexts = sentenceNodes
    .filter((node) => node.type === "Sentence")
    .map((node) => {
      const sentenceText = node.raw.trim();
      // Ensure proper ending punctuation
      return sentenceText.match(/[.!?]$/) ? sentenceText : sentenceText + ".";
    });

  let current = "";
  const blocks = [];

  sentenceTexts.forEach((sentence) => {
    if (!sentence) return;

    if ((current + " " + sentence).length > maxLength) {
      if (current.trim()) {
        blocks.push(current.trim());
      }
      current = sentence;
    } else {
      current += (current ? " " : "") + sentence;
    }
  });

  if (current.trim()) blocks.push(current.trim());

  return blocks.map((block, index) => (
    <span key={index}>
      {block}
      <br />
      <br />
    </span>
  ));
};

export const splitFirstAndRemaining = (text, firstLength = 700) => {
  if (!text || typeof text !== "string") text = String(text);

  const sentenceNodes = split(text);

  const sentenceTexts = sentenceNodes
    .filter((node) => node.type === "Sentence")
    .map((node) => {
      const sentenceText = node.raw.trim();
      return sentenceText.match(/[.!?]$/) ? sentenceText : sentenceText + ".";
    });

  let current = "";
  let firstPart = "";
  let remaining = "";
  let firstPartDone = false;

  sentenceTexts.forEach((sentence) => {
    if (!sentence) return;

    if (!firstPartDone) {
      if ((current + " " + sentence).trim().length <= firstLength) {
        current += (current ? " " : "") + sentence;
      } else {
        firstPart = current.trim();
        remaining = sentence;
        current = "";
        firstPartDone = true;
      }
    } else {
      remaining += (remaining ? " " : "") + sentence;
    }
  });

  if (!firstPartDone) {
    firstPart = current.trim();
  } else if (current.trim()) {
    remaining = current.trim() + (remaining ? " " + remaining : "");
  }

  return {
    firstPart,
    remaining,
  };
};

// export const splitChar = (text = "", maxLength = 500) => {
//   if (!text) return null;

//   const sentences = text
//     .split(".")
//     .map(s => s.trim())
//     .filter(Boolean)
//     .map(s => s + ".");

//   let current = "";
//   const blocks = [];

//   sentences.forEach(sentence => {
//     if ((current + " " + sentence).length > maxLength) {
//       blocks.push(current.trim());
//       current = sentence;
//     } else {
//       current += " " + sentence;
//     }
//   });

//   if (current.trim()) blocks.push(current.trim());

//   // 🔥 return JSX directly
//   return blocks.map((block, index) => (
//     <span key={index}>
//       {block}
//       <br />
//       <br />
//     </span>
//   ));
// };

// export const splitFirstAndRemaining = (text, firstLength = 700) => {
//   if (!text || typeof text !== "string") text = String(text);

//   const sentences = text
//     .split(".")
//     .map(s => s.trim())
//     .filter(Boolean)
//     .map(s => s + ".");

//   let current = "";
//   const firstPartArray = [];
//   const remainingArray = [];
//   let firstPartDone = false;

//   sentences.forEach(sentence => {
//     if (!firstPartDone) {
//       if ((current + " " + sentence).trim().length <= firstLength) {
//         current += " " + sentence;
//       } else {
//         if (current.trim()) firstPartArray.push(current.trim());
//         current = sentence;
//         firstPartDone = true;
//       }
//     } else {
//       remainingArray.push(sentence);
//     }
//   });

//   if (!firstPartDone && current.trim()) {
//     firstPartArray.push(current.trim());
//   } else if (firstPartDone && current.trim()) {
//     remainingArray.unshift(current.trim());
//   }

//   return {
//     firstPart: firstPartArray.join(" "),
//     remaining: remainingArray.join(" "),
//   };
// };
