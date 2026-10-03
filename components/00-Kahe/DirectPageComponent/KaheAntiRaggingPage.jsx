"use client";

import InnerBanner from "../common-components/InnerBanner";
import StickyBreadcrumb from "../common-components/StickyNavBan";
import Sidebar from "../common-components/Sidebar";
import { about } from "@/JSON/ACADEMIC/Overview";
import antiRaggingData from "@/JSON/About/antiRagging.json";

const KaheAntiRaggingPage = () => {
  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "KAHE Anti-ragging" },
  ];

  return (
    <>
      <InnerBanner data={antiRaggingData?.bannerCon} />

      <section className="bg-white breadcrumb sticky-top">
        <StickyBreadcrumb items={breadcrumbItems} />
      </section>

      <main className="section-wid d-flex gap-4 py-5 sta-commitee">
        <div className="rbt-course-details-area w-100">
          <div className="row g-5">
            <div className="col-lg-9">
              <div className="anti-ragging-wrapper">
                {/* Page Title */}
                <h2 className="decor-ti text-center mb-5" style={{ fontSize: "2.5rem", lineHeight: "1.3" }}>
                  {antiRaggingData?.title}
                </h2>

                <div className="row g-5 mb-5 align-items-start">
                  {/* Left Column: Helpline & UGC Info */}
                  <div className="col-md-6">
                    {antiRaggingData?.sections?.map((sec, idx) => (
                      <div key={idx} className="mb-5">
                        <h3 className="h4 mb-3" style={{ fontSize: "1.45rem", color: "#153b1c", fontWeight: "700" }}>
                          {sec.title}
                        </h3>
                        <ul className="list-unstyled ps-3 mb-0" style={{ listStyleType: "disc" }}>
                          {sec.items?.map((item, iIndex) => (
                            <li key={iIndex} className="mb-3 ms-3" style={{ fontSize: "1.15rem", lineHeight: "1.6" }}>
                              {item.url ? (
                                <a
                                  href={item.url}
                                  target={item.target || "_self"}
                                  rel="noopener noreferrer"
                                  className="text-primary text-decoration-none fw-medium"
                                  style={{ fontSize: "1.15rem" }}
                                >
                                  {item.text}
                                </a>
                              ) : (
                                <span style={{ fontSize: "1.15rem", color: "#333" }}>{item.text}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Right Column: Warning Banner */}
                  <div className="col-md-6 d-flex flex-column justify-content-center text-center p-5 rounded shadow-sm bg-light border">
                    <h2
                      className="text-uppercase fw-bold mb-4"
                      style={{
                        fontSize: "1.65rem",
                        letterSpacing: "0.5px",
                        lineHeight: "1.6",
                        color: "#000",
                        fontWeight: "800",
                      }}
                    >
                      {antiRaggingData?.warningText}
                    </h2>
                    <p className="fs-4 text-secondary mb-3" style={{ fontSize: "1.25rem", fontWeight: "500" }}>
                      {antiRaggingData?.subWarning}
                    </p>
                    {antiRaggingData?.ugcLink && (
                      <a
                        href={antiRaggingData?.ugcUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fw-bold text-primary text-decoration-none"
                        style={{ fontSize: "1.35rem" }}
                      >
                        {antiRaggingData?.ugcLink}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="col-lg-3 px-0 d-none d-lg-block sidebar-pg">
              <div className="course-sidebar sticky-top">
                <div className="inner">
                  <div className="content-item-content">
                    <Sidebar subMenu={about} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default KaheAntiRaggingPage;
