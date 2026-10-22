"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FirstLetterUp } from "@/utils/functions.utils";
import Link from "next/link";

const Programmes = ({ programmeContent }) => {
  const router = useRouter();

  const programmeTabs = programmeContent?.programmes?.content || [];
  const curriculumTabs = programmeContent?.curriculum?.content || [];

  const [activeData, setActiveData] = useState(
    programmeTabs?.length > 0 ? programmeTabs[0] : null,
  );
  const [isInitialized, setIsInitialized] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [activeData]);

  // Function to find and set the active data based on localStorage
  const setActiveDataFromStorage = useCallback(() => {
    const activeMenu = localStorage.getItem("activeMenu");

    if (activeMenu === "cyber") {
      if (programmeTabs?.length > 0) {
        const find = programmeTabs.find((item) => item.key === "cyber");

        if (find) {
          setActiveData(find);
          return true;
        }
      }
    }
    if (activeMenu === "cognitive") {
      if (programmeTabs?.length > 0) {
        const find = programmeTabs.find((item) => item.key === "cognitive");

        if (find) {
          setActiveData(find);
          return true;
        }
      }
    }

    if (activeMenu === "bcomCA") {
      if (curriculumTabs?.length > 0) {
        const find = curriculumTabs.find((item) => item.key === "bcomCA");

        if (find) {
          setActiveData(find);
          return true;
        }
      }
    }

    if (activeMenu === "bcomIT") {
      if (curriculumTabs?.length > 0) {
        const find = curriculumTabs.find((item) => item.key === "bcomIT");

        if (find) {
          setActiveData(find);
          return true;
        }
      }
    }

    if (activeMenu === "bcomPA") {
      if (curriculumTabs?.length > 0) {
        const find = curriculumTabs.find((item) => item.key === "bcomPA");

        if (find) {
          setActiveData(find);
          return true;
        }
      }
    }

    if (activeMenu === "bcomBPS") {
      if (curriculumTabs?.length > 0) {
        const find = curriculumTabs.find((item) => item.key === "bcomBPS");

        if (find) {
          setActiveData(find);
          return true;
        }
      }
    }

    if (activeMenu === "bcomIAF") {
      if (curriculumTabs?.length > 0) {
        const find = curriculumTabs.find((item) => item.key === "bcomIAF");

        if (find) {
          setActiveData(find);
          return true;
        }
      }
    }

    if (activeMenu === "bcomFA") {
      if (curriculumTabs?.length > 0) {
        const find = curriculumTabs.find((item) => item.key === "bcomFA");

        if (find) {
          setActiveData(find);
          return true;
        }
      }
    }
    return false;
  }, [curriculumTabs]);

  /* ---------------------------------------------------
   * INITIAL SETUP - Run only once when component mounts and data is ready
   * --------------------------------------------------- */
  useEffect(() => {
    if (programmeTabs.length > 0 && !isInitialized) {
      // Check if there's already an activeMenu in localStorage

      const activeMenu = localStorage.getItem("activeMenu");
      console.log("activeMenu", activeMenu);

      if (activeMenu === "cyber") {
        setActiveDataFromStorage();
      }

      if (activeMenu === "cognitive") {
        setActiveDataFromStorage();
      }

      setIsInitialized(true);
    }

    if (curriculumTabs.length > 0 && !isInitialized) {
      // Check if there's already an activeMenu in localStorage

      const activeMenu = localStorage.getItem("activeMenu");
      console.log("activeMenu", activeMenu);

      if (activeMenu === "bcomCA") {
        setActiveDataFromStorage();
      }

      if (activeMenu === "bcomIT") {
        setActiveDataFromStorage();
      }
      if (activeMenu === "bcomPA") {
        setActiveDataFromStorage();
      }
      if (activeMenu === "bcomBPS") {
        setActiveDataFromStorage();
      }
      if (activeMenu === "bcomIAF") {
        setActiveDataFromStorage();
      }

      if (activeMenu === "bcomFA") {
        setActiveDataFromStorage();
      }

      setIsInitialized(true);
    }
  }, [curriculumTabs, isInitialized, setActiveDataFromStorage]);

  /* ---------------------------------------------------
   * HANDLE ACTIVE MENU CHANGE FROM LOCAL STORAGE EVENT
   * --------------------------------------------------- */
  useEffect(() => {
    if (!isInitialized || programmeTabs.length === 0) return;

    const handleActiveMenuChange = () => {
      console.log("🔄 Programmes: ActiveMenu changed event received");
      setActiveDataFromStorage();
    };

    // Listen for the custom event
    window.addEventListener("activeMenuChanged", handleActiveMenuChange);

    // Also listen for direct storage changes
    const handleStorageChange = (e) => {
      console.log("e.key", e.key);

      if (e.key === "activeMenu") {
        console.log("💾 Storage changed for activeMenu:", e.newValue);
        if (e.newValue === "cyber") {
          handleActiveMenuChange();
        }
        if (e.newValue === "cognitive") {
          handleActiveMenuChange();
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("activeMenuChanged", handleActiveMenuChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [isInitialized, programmeTabs, setActiveDataFromStorage]);

  useEffect(() => {
    if (!isInitialized || curriculumTabs.length === 0) return;

    const handleActiveMenuChange = () => {
      console.log("🔄 curriculumTabs: ActiveMenu changed event received");
      setActiveDataFromStorage();
    };

    // Listen for the custom event
    window.addEventListener("activeMenuChanged", handleActiveMenuChange);

    // Also listen for direct storage changes
    const handleStorageChange = (e) => {
      console.log("e.key", e.key);

      if (e.key === "activeMenu") {
        console.log("💾 Storage changed for activeMenu:", e.newValue);

        if (e.newValue === "bcomCA") {
          handleActiveMenuChange();
        }

        if (e.newValue === "bcomIT") {
          handleActiveMenuChange();
        }

        if (e.newValue === "bcomPA") {
          handleActiveMenuChange();
        }

        if (e.newValue === "bcomBPS") {
          handleActiveMenuChange();
        }

        if (e.newValue === "bcomIAF") {
          handleActiveMenuChange();
        }

        if (e.newValue === "bcomFA") {
          handleActiveMenuChange();
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("activeMenuChanged", handleActiveMenuChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [isInitialized, programmeTabs, setActiveDataFromStorage]);

  /* ---------------------------------------------------
   * HANDLE TAB CLICKS
   * --------------------------------------------------- */
  const handleTabClick = (item) => {
    console.log("🖱️ Tab clicked:", item.key, item.title);

    // Set the active data
    setActiveData(item);

    // Track the manually selected tab (optional)
    // This helps if you want to persist the selection across page reloads
    localStorage.setItem("selectedTab", item.key);

    // DON'T remove the activeMenu - we want to keep it
    // This allows the auto-selection to work when needed
    console.log("✅ Tab set to:", item.key);
  };

  // Don't render until initialized with data
  if (!activeData || programmeTabs.length === 0) {
    return (
      <section
        className="kahe-transfer-wrapper d-none d-md-grid"
        id="programme"
      >
        <div className="kahe-transfer-left">
          <div className="kahe-transfer-img-overlay">
            <div className="kahe-transfer-text-box">
              <p>Loading...</p>
            </div>
          </div>
        </div>
        <div className="kahe-transfer-right">
          <h2 className="kahe-transfer-yellow w-decor-ti">
            Student Programmes
          </h2>
          <div className="kahe-transfer-link-box">
            <p>Loading programmes...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="kahe-transfer-wrapper d-none d-md-grid" id="programme">
      {/* LEFT SIDE CONTENT */}
      <div
        className="kahe-transfer-left"
        style={{ backgroundImage: `url(${activeData.img})` }}
      >
        <div className="kahe-transfer-img-overlay">
          <div className="kahe-transfer-text-box">
            {/* PROGRAMME TYPE SCREEN */}
            {activeData.type === "programme" &&
              (activeData.items
                ? activeData?.items?.map((item, i) => (
                    <div className="program-overlay-row d-flex" key={i}>
                      <i className="feather-chevron-right mt-2 me-3 text-white"></i>
                      <span className="main-sub-ti text-white">
                        {FirstLetterUp(item)}
                      </span>
                    </div>
                  ))
                : activeData.multiItems
                  ? activeData?.multiItems?.map((item, i) => (
                      <div key={i} className="pb-4">
                        {item.title && (
                          <div className="program-overlay-row d-flex">
                            <i className="feather-chevron-right mt-2 me-3 text-white"></i>
                            <span className="main-sub-ti text-white mb-2">
                              {FirstLetterUp(item.title)}
                            </span>
                          </div>
                        )}

                        {item.desc && (
                          <p className=" text-white ps-5">
                            {FirstLetterUp(item.desc)}
                          </p>
                        )}
                        {item?.url && (
                          <Link
                            target={item?.target || "_blank"}
                            className="read-more-btn mt-auto"
                            href={item?.url || "#"}
                          >
                            <span className="rbt-btn-link px-5  text-white">
                              {item?.btnText}{" "}
                              <i className="feather-arrow-up-right"></i>
                            </span>
                          </Link>
                        )}

                        {item?.url2 && (
                          <Link
                            target={item?.target || "_blank"}
                            className="read-more-btn mt-auto"
                            href={item?.url2 || "#"}
                          >
                            <span className="rbt-btn-link px-5  text-white">
                              {item?.btnText2}{" "}
                              <i className="feather-arrow-up-right"></i>
                            </span>
                          </Link>
                        )}

                        {item?.url3 && (
                          <Link
                            target={item?.target || "_blank"}
                            className="read-more-btn mt-auto"
                            href={item?.url3 || "#"}
                          >
                            <span className="rbt-btn-link px-5  text-white">
                              {item?.btnText3}{" "}
                              <i className="feather-arrow-up-right"></i>
                            </span>
                          </Link>
                        )}

                        {item.list && (
                          <ul className="rbt-list-style-1 ps-5">
                            {item.list.map((v, i) => (
                              <li key={i} className=" mt-0 pt-0">
                                <i className="feather-check"></i>
                                <span
                                  className="text-start text-white"
                                  dangerouslySetInnerHTML={{ __html: v }}
                                ></span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))
                  : null)}

            {/* CURRICULUM TITLE */}
            {activeData.type === "curriculum" && (
              <h3 className="main-sub-ti text-white">
                {FirstLetterUp(activeData.title)}
              </h3>
            )}

            {/* CURRICULUM SLIDER BUTTON */}
            {activeData.type === "curriculum" && (
              <button
                style={{ width: "fit-content" }}
                className="rbt-btn hover-icon-reverse mt-4"
                onClick={() => setSidebarOpen(true)}
              >
                <span className="icon-reverse-wrapper">
                  <span className="btn-text">View Curricular batches</span>
                  <span className="btn-icon">
                    <i className="feather-arrow-right"></i>
                  </span>
                  <span className="btn-icon">
                    <i className="feather-arrow-right"></i>
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>

        {/* SLIDING SIDEBAR PANEL */}
        <div
          className={`kahe-curriculum-slide-panel ${
            sidebarOpen ? "kahe-curriculum-slide-panel-open" : ""
          }`}
        >
          <div className="kahe-curriculum-slide-inner">
            <span
              className="kahe-curriculum-slide-close"
              onClick={() => setSidebarOpen(false)}
            >
              ×
            </span>

            <h4 className="kahe-curriculum-slide-title">{activeData.title}</h4>

            <ul className="kahe-curriculum-slide-list">
              {activeData?.items?.map((batch, i) => {
                const hasValidLink =
                  typeof batch === "object" &&
                  batch !== null &&
                  (typeof batch.link === "string" || typeof batch.link === "number");
                return hasValidLink ? (
                  <a
                    key={i}
                    href={batch.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="kahe-curriculum-year-link"
                  >
                    <li className="kahe-curriculum-slide-item">
                      {batch.year || batch}
                    </li>
                  </a>
                ) : (
                  <li key={i} className="kahe-curriculum-slide-item">
                    {typeof batch === "string" ? batch : batch?.year}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE LISTING */}
      <div className="kahe-transfer-right">
        <h2 className="kahe-transfer-yellow w-decor-ti">Student Programmes</h2>

        <div className="kahe-transfer-link-box">
          <h3 className="main-sub-ti">
            {FirstLetterUp(programmeContent.programmes.title)}
          </h3>

          {programmeContent.programmes.caption && (
            <p className="mt-2 " style={{fontSize:"14px"}}>{programmeContent.programmes.caption}</p>
          )}
          <ul>
            {programmeTabs.map((item) => (
              <li
                key={item.key}
                className={activeData.key === item.key ? "active" : ""}
                onClick={() => handleTabClick(item)}
              >
                {item.title}
              </li>
            ))}
          </ul>

          <h3 className="main-sub-ti">
            {FirstLetterUp(programmeContent?.curriculum?.title)}
          </h3>
          <ul>
            {curriculumTabs.map((item) => (
              <li
                key={item.key}
                className={activeData.key === item.key ? "active" : ""}
                onClick={() => handleTabClick(item)}
              >
                {item.title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Programmes;
