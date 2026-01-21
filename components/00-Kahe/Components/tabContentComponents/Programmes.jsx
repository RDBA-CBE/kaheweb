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
        
        if (find && (!activeData || activeData.key !== "cyber")) {
          setActiveData(find);
          
          return true;
        }
      }
    }
    return false;
  }, [programmeTabs, activeData]);

  /* ---------------------------------------------------
   * INITIAL SETUP - Run only once when component mounts and data is ready
   * --------------------------------------------------- */
  useEffect(() => {
    if (programmeTabs.length > 0 && !isInitialized) {
      
      // Check if there's already an activeMenu in localStorage
      const activeMenu = localStorage.getItem("activeMenu");
      
      if (activeMenu === "cyber") {
        setActiveDataFromStorage();
      }
      
      setIsInitialized(true);
    }
  }, [programmeTabs, isInitialized, setActiveDataFromStorage]);

  /* ---------------------------------------------------
   * HANDLE ACTIVE MENU CHANGE FROM LOCAL STORAGE EVENT
   * --------------------------------------------------- */
  useEffect(() => {
    if (!isInitialized || programmeTabs.length === 0) return;

    const handleActiveMenuChange = () => {
      setActiveDataFromStorage();
    };

    // Listen for the custom event
    window.addEventListener("activeMenuChanged", handleActiveMenuChange);

    // Also listen for direct storage changes
    const handleStorageChange = (e) => {
      if (e.key === "activeMenu") {
        console.log("💾 Storage changed for activeMenu:", e.newValue);
        if (e.newValue === "cyber") {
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
   * FALLBACK: Polling mechanism for reliability
   * --------------------------------------------------- */
  useEffect(() => {
    if (!isInitialized || programmeTabs.length === 0) return;

    let timeoutId;
    
    const checkAndSetActiveData = () => {
      const activeMenu = localStorage.getItem("activeMenu");
      
      if (activeMenu === "cyber") {
        if (!activeData || activeData.key !== "cyber") {
          console.log("⏰ Polling: Setting active data for cyber");
          setActiveDataFromStorage();
        }
      }
      
      // Check again in 100ms (shorter interval for better responsiveness)
      timeoutId = setTimeout(checkAndSetActiveData, 100);
    };
    
    // Start polling after a brief delay
    timeoutId = setTimeout(checkAndSetActiveData, 500);
    
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isInitialized, programmeTabs, activeData, setActiveDataFromStorage]);

  /* ---------------------------------------------------
   * Handle manual clicks on tabs - clear the localStorage flag
   * --------------------------------------------------- */
  // const handleTabClick = (item) => {
  //   setActiveData(item);
  //   if (localStorage.getItem("activeMenu") === "cyber") {
  //     localStorage.removeItem("activeMenu");
  //   }
  // };

  // Don't render until initialized with data
  if (!activeData || programmeTabs.length === 0) {
    return (
      <section className="kahe-transfer-wrapper d-none d-md-grid" id="programme">
        <div className="kahe-transfer-left">
          <div className="kahe-transfer-img-overlay">
            <div className="kahe-transfer-text-box">
              <p>Loading...</p>
            </div>
          </div>
        </div>
        <div className="kahe-transfer-right">
          <h2 className="kahe-transfer-yellow w-decor-ti">Student Programmes</h2>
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
              {activeData.items?.map((batch, i) => (
                <a
                  key={i}
                  href={batch.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kahe-curriculum-year-link"
                >
                  <li className="kahe-curriculum-slide-item">{batch.year}</li>
                </a>
              ))}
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