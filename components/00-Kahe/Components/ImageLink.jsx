"use client";

import { useEffect, useState } from "react";
import {
  FirstLetterUp,
  getCustomImageStyle,
  getLinkTarget,
  renderWithSplitChar,
  splitChar,
  splitFirstAndRemaining,
} from "@/utils/functions.utils";
import JsonNextLink from "./JsonNextLink";

const ImageLink = ({ data, firstParaLimit, firstParaSplit, order }) => {
  const [splitLimit, setSplitLimit] = useState(firstParaLimit ?? 900);

  console.log("firstParaLimit", firstParaLimit);
  console.log("firstParaSplit", firstParaSplit);

  // Decide split size by screen width
  const getSplitLimit = (width) => {
    if (width >= 1500) return firstParaLimit ?? 900;
    if (width >= 1130) return firstParaLimit ?? 700;
    if (width >= 992) return firstParaLimit ?? 600;
    if (width >= 768) return firstParaLimit ?? 650;
    return firstParaLimit ?? 400;
  };

  useEffect(() => {
    const updateSplit = () => {
      setSplitLimit(getSplitLimit(window.innerWidth));
    };

    updateSplit(); // initial run
    window.addEventListener("resize", updateSplit);

    return () => window.removeEventListener("resize", updateSplit);
  }, []);

  return (
    <div className="commitee">
      {data?.title && (
        <div className="decor-ti">{FirstLetterUp(data?.title)}</div>
      )}

      <div className="row py-5">
        {data?.content?.map((item, index) => {
          const { hasImageStyles, imgStyle, wrapperStyle } =
            getCustomImageStyle(item);
          const itemOrder = item?.order || order;
          const useFloatFullWidth = item?.fullWidthAfterImage === true;
          const hasCustomLayout =
            item?.fullWidthAfterImage !== undefined ||
            Boolean(item?.nextLink) ||
            hasImageStyles;

          const renderLinksAndUrl = () => (
            <>
              {item?.links && item?.links.length > 0 && (
                <ul
                  className={item?.ulcls || "ps-0"}
                  style={{ listStyle: "none" }}
                >
                  {item?.links?.map((linkItem, linkIndex) => (
                    <li
                      key={linkIndex}
                      className={`my-0 d-flex align-items-start gap-4 ps-0 ${
                        linkItem?.clsname || ""
                      }`}
                    >
                      <span className="mt-1">
                        {linkItem?.icon && (
                          <i className={`${linkItem.icon}`}></i>
                        )}
                        {linkItem?.title && (
                          <p className="me-2 fw-semibold">{linkItem.title}</p>
                        )}
                      </span>

                      {linkItem?.url ? (
                        <a
                          href={linkItem.url}
                          target={getLinkTarget(
                            linkItem.url,
                            linkItem?.target,
                            "_blank"
                          )}
                          className="text-decoration-none"
                        >
                          {linkItem.text}
                        </a>
                      ) : (
                        <span>{linkItem.text}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {item?.url && (
                <a
                  href={item.url}
                  className="read-more-btn"
                  target={getLinkTarget(item.url, item?.target, "_blank")}
                >
                  <span className="rbt-btn-link">
                    {item?.urlText || "For More Information"}
                    <i className="feather-arrow-up-right"></i>
                  </span>
                </a>
              )}

              <JsonNextLink link={item?.nextLink} />
            </>
          );

          const renderHeadingAndUrl1 = () => (
            <>
              {item?.title1 && (
                <div className="decor-ti">{FirstLetterUp(item?.title1)}</div>
              )}

              {item.title && <h2 className="main-sub-ti">{item.title}</h2>}

              {item?.url1 && (
                <div className="mb-4">
                  <a
                    href={item.url1}
                    target={getLinkTarget(item.url1, item?.target1)}
                    className="read-more-btn"
                  >
                    <span className="rbt-btn-link">
                      {item?.urlText1 || "For More Information"}
                      <i className="feather-arrow-up-right"></i>
                    </span>
                  </a>
                </div>
              )}
            </>
          );

          const renderRightImage = (extraClass = "") =>
            item?.src ? (
              <div
                className={`imageLink-item2 ${hasImageStyles ? "imageLink-item2--custom" : ""} ${extraClass}`.trim()}
                style={wrapperStyle}
              >
                <img
                  src={item.src || "/images/Kahe/team-13.png"}
                  alt={item.title || ""}
                  style={imgStyle}
                />
              </div>
            ) : null;

          const renderNewlineParagraphs = (text, extraClass = "") => {
            const paragraphs = String(text || "")
              .split(/\r?\n+/)
              .map((part) => part.trim())
              .filter(Boolean);

            return paragraphs.map((para, pIdx) => (
              <p
                key={pIdx}
                className={`imageLink-newline-para ${extraClass}`.trim()}
              >
                {para}
              </p>
            ));
          };

          if (useFloatFullWidth) {
            return (
              <div
                className={`imageLink-sec imageLink-sec--float ${itemOrder ? `${itemOrder}` : ""}`.trim()}
                key={index}
              >
                {renderRightImage("imageLink-item2--float")}
                {renderHeadingAndUrl1()}
                {item?.content && renderNewlineParagraphs(item.content, "imageLink-float-content")}
                {renderLinksAndUrl()}
              </div>
            );
          }

          const effectiveSplitLimit =
            item?.fullWidthAfterImage === false
              ? Number.MAX_SAFE_INTEGER
              : splitLimit;

          const { firstPart, remaining } = item.content
            ? splitFirstAndRemaining(item.content, effectiveSplitLimit)
            : { firstPart: "", remaining: "" };

          return (
            <div
              className={`imageLink-sec ${hasCustomLayout ? "imageLink-sec--custom" : ""} ${itemOrder ? `${itemOrder}` : ""}`.trim()}
              key={index}
            >
              <div className={`imageLink-item1 ${itemOrder ? `${itemOrder}` : ""}`}>
                {renderHeadingAndUrl1()}

                {/* First part */}
                {firstPart &&
                  (item?.fullWidthAfterImage === false ? (
                    renderNewlineParagraphs(item.content)
                  ) : (
                    <p>
                      {splitChar(
                        firstPart,
                        item?.firstParaSplit ?? firstParaSplit ?? 700,
                        item?.tagClasses
                      )}
                    </p>
                  ))}

                {renderLinksAndUrl()}
              </div>

              {renderRightImage()}

              {/* Remaining part */}
              {remaining && (
                <p
                  className={
                    hasCustomLayout ? "mt-4 imageLink-remaining" : "mt-4"
                  }
                >
                  {splitChar(remaining, splitLimit, item?.tagClasses)}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ImageLink;
