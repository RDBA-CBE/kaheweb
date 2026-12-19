import Link from "next/link";
import {
  formatSidebarLink,
  getLinkTarget,
  isExternalUrl,
  isPdfUrl,
} from "@/utils/functions.utils";

/**
 * Renders a styled Next.js Link or external anchor from JSON config when both url and label are present.
 */
const JsonNextLink = ({ link, className = "" }) => {
  if (!link || typeof link !== "object") return null;

  const rawUrl = String(link.url || link.href || "").trim();
  const label = String(link.text || link.label || "").trim();

  if (!rawUrl || !label) return null;

  const variant =
    typeof link.variant === "string"
      ? link.variant
      : typeof link.style === "string"
      ? link.style
      : "button";

  const variantClass =
    variant === "inline" || variant === "link"
      ? "kahe-next-link kahe-next-link--inline kahe-inline-link"
      : variant === "outline"
      ? "kahe-next-link kahe-next-link--outline"
      : "kahe-next-link kahe-next-link--button";

  const inlineStyle =
    link.customStyle && typeof link.customStyle === "object"
      ? link.customStyle
      : link.style && typeof link.style === "object"
      ? link.style
      : undefined;

  const isExternal =
    isExternalUrl(rawUrl) ||
    isPdfUrl(rawUrl) ||
    rawUrl.startsWith("mailto:") ||
    rawUrl.startsWith("tel:");

  const href = isExternal ? rawUrl : formatSidebarLink(rawUrl);
  const target = getLinkTarget(
    rawUrl,
    link.target,
    isExternal ? "_blank" : undefined
  );
  const rel = target === "_blank" ? "noopener noreferrer" : undefined;
  const combinedClass = `${variantClass} ${link.className || ""} ${className}`.trim();

  const iconClass =
    link.icon || (target === "_blank" ? "feather-arrow-up-right" : "feather-arrow-right");

  const content = (
    <>
      <span>{label}</span>
      {link.showIcon !== false && <i className={iconClass} aria-hidden="true"></i>}
    </>
  );

  return (
    <div className="kahe-next-link-wrap">
      {isExternal ? (
        <a
          href={href}
          target={target}
          rel={rel}
          className={combinedClass}
          style={inlineStyle}
        >
          {content}
        </a>
      ) : (
        <Link href={href} className={combinedClass} style={inlineStyle}>
          {content}
        </Link>
      )}
    </div>
  );
};

export default JsonNextLink;
