import { FirstLetterUp, getCustomImageStyle, navigateBackWithFallback } from "@/utils/functions.utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";
import "venobox/dist/venobox.min.css";

const DEFAULT_GALLERY_IMAGE_STYLE = {
  width: "100%",
  height: "240px",
  objectFit: "cover",
  objectPosition: "center",
  display: "block",
  borderRadius: "6px",
};

export const GalleryGrid = ({ images = [], defaultImageStyle }) => (
  <div className="lab-container parent-gallery-container">
    {images.map((item, i) => {
      const { imgStyle } = getCustomImageStyle(item);
      const resolvedStyle = {
        ...DEFAULT_GALLERY_IMAGE_STYLE,
        ...defaultImageStyle,
        ...imgStyle,
      };

      return (
        <Link
          className="lab-item child-gallery-single"
          key={i}
          href={item.src}
          data-gall="gallery01"
          title={item.title}
        >
          <img src={item.src} alt={item.alt || item.title || ""} style={resolvedStyle} />
          {item.title && <p>{item.title}</p>}
        </Link>
      );
    })}
  </div>
);

const GalleryPage = ({ content }) => {
  const router = useRouter();
  useEffect(() => {
    import("venobox/dist/venobox.min.js").then((venobox) => {
      new venobox.default({
        selector: ".child-gallery-single",
        numeration: true,
        infinigall: true,
        spinner: "rotating-plane",
      });
    });
  }, []);

  const goBack = () => {
    navigateBackWithFallback(router, content?.breadcrumbItems);
  };

  const { imgStyle: sectionImageStyle } = getCustomImageStyle(content || {});

  return (
    <>
      <section className="section-wid gal-pg section-bg1">
        <div className="section-title d-flex justify-content-between ">
          <h2
            className="decor-ti "
            dangerouslySetInnerHTML={{
              __html: FirstLetterUp(content.title),
            }}
          ></h2>

          <div className=" d-flex ">
            <div className="py-0">
              <div
                onClick={goBack}
                className="kahe-btn-primary rbt-btn hover-icon-reverse"
                style={{ cursor: "pointer" }}
              >
                <span className="icon-reverse-wrapper">
                  <span className="btn-text">Go Back</span>
                  <span className="btn-icon">
                    <i className="feather-arrow-right"></i>
                  </span>
                  <span className="btn-icon">
                    <i className="feather-arrow-right"></i>
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
        {content?.multiImages ? (
          content?.multiImages?.map((item, i) => {
            const { hasImageStyles: hasGroupStyles, imgStyle: groupStyle } =
              getCustomImageStyle(item);
            return (
              <div key={i} className={i === 0 ? "mt-3 mb-4" : "mt-5 mb-4"}>
                <div className="mb-3">
                  <h3 className="main-ti text-black mb-0">{item?.title}</h3>
                </div>
                <GalleryGrid
                  images={item.images}
                  defaultImageStyle={
                    hasGroupStyles ? groupStyle : sectionImageStyle
                  }
                />
              </div>
            );
          })
        ) : content?.images ? (
          <GalleryGrid
            images={content.images}
            defaultImageStyle={sectionImageStyle}
          />
        ) : null}
      </section>
    </>
  );
};

export default GalleryPage;
