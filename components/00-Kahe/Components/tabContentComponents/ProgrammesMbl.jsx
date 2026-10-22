"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FirstLetterUp } from "@/utils/functions.utils";

const ProgrammesMbl = ({ programmeContent }) => {
  const router = useRouter();

  const [activeMain, setActiveMain] = useState("programmes");
  const [activeProgramme, setActiveProgramme] = useState("ug");
  const [openAccordion, setOpenAccordion] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const programmeTabs = programmeContent?.programmes?.content || [];
  const curriculumTabs = programmeContent?.curriculum?.content || [];

  const navigateToBatch = (yearLink) => {
    window.open(yearLink, "_blank");
  };

  // Function to find and set the active data based on localStorage
  const setActiveDataFromStorage = useCallback(() => {
    const activeMenu = localStorage.getItem("activeMenu");

    if (activeMenu === "cyber") {
      if (programmeTabs?.length > 0) {
        const find = programmeTabs.find((item) => item.key === "cyber");
        
        if (find) {
          // Set active programme to "cyber"
          setActiveProgramme("cyber");
          
          // If the cyber tab has multiItems, open its accordion
          if (find.multiItems) {
            const programmeIndex = programmeTabs.findIndex(item => item.key === "cyber");
            if (programmeIndex !== -1) {
              setOpenAccordion(programmeIndex);
            }
          }
          return true;
        }
      }
    }
    return false;
  }, [programmeTabs]);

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
      console.log("🔄 ProgrammesMbl: ActiveMenu changed event received");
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
   * HANDLE TAB CLICKS
   * --------------------------------------------------- */
  const handleTabClick = (itemKey) => {
    console.log("🖱️ Mobile Tab clicked:", itemKey);
    
    // Set the active programme
    setActiveProgramme(itemKey);
    
    // Track the manually selected tab
    localStorage.setItem("selectedTab", itemKey);
    
    // Open accordion for the selected programme if it has multiItems
    const programmeIndex = programmeTabs.findIndex(item => item.key === itemKey);
    if (programmeIndex !== -1 && programmeTabs[programmeIndex].multiItems) {
      setOpenAccordion(programmeIndex);
    } else {
      setOpenAccordion(null);
    }
    
    console.log("✅ Mobile Tab set to:", itemKey);
  }

  const handleMainTabClick = (tabType) => {
    setActiveMain(tabType);
    // Clear accordion when switching main tabs
    setOpenAccordion(null);
  }

  // Find the active data based on activeProgramme
  const activeData = programmeTabs.find((p) => p.key === activeProgramme);

  return (
    <div className="mobile-wrapper d-md-none">
      <h2 className="main-ti">Student Programmes</h2>

      <div className="mobile-main-tab">
        <button
          className={`main-sub-ti ${
            activeMain === "programmes" ? "active-main-btn" : "main-btn"
          }`}
          onClick={() => handleMainTabClick("programmes")}
        >
          Programmes
        </button>

        <button
          className={`main-sub-ti ${
            activeMain === "curriculum" ? "active-main-btn" : "main-btn"
          }`}
          onClick={() => handleMainTabClick("curriculum")}
        >
          Curriculum
        </button>
      </div>

      {/* ============================= PROGRAMMES ============================= */}
      {activeMain === "programmes" && (
        <>
          {programmeTabs?.some((item) => item.items) ? (
            <>
              {/* INNER MENU */}
              <div className="inner-program-tabs">
                {programmeTabs.map((item) => (
                  <button
                    key={item.key}
                    className={
                      activeProgramme === item.key
                        ? "active-inner-btn"
                        : "inner-btn"
                    }
                    onClick={() => handleTabClick(item.key)}
                  >
                    {item.title}
                  </button>
                ))}
              </div>

              {/* FILTERED ITEM DISPLAY */}
              {activeData && (
                <div className="program-overlay-container">
                  <div
                    className="program-bg-image"
                    style={{
                      backgroundImage: `url(${activeData.img})`,
                    }}
                  />

                  <div className="program-overlay-box">
                    {activeData?.items?.map((program, idx) => (
                      <div className="program-overlay-row" key={idx}>
                        <i className="feather-chevron-right me-3 "></i>
                        <span className="main-sub-ti ">
                          {program}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : programmeTabs?.some((item) => item.multiItems) ? (
            <>
              <div className="curriculum-wrapper">
                {programmeTabs.map((programme, programmeIndex) => (
                  <div className="curriculum-item" key={programme.key}>
                    <div
                      className="curriculum-header"
                      onClick={() => {
                        const isOpening = openAccordion !== programmeIndex;
                        setOpenAccordion(
                          isOpening ? programmeIndex : null
                        );
                        
                        // When opening an accordion, set it as active programme
                        if (isOpening) {
                          handleTabClick(programme.key);
                        }
                      }}
                    >
                      <p className="text-black acc-ti">{programme.title}</p>
                      <span>
                        {openAccordion === programmeIndex ? "−" : "+"}
                      </span>
                    </div>

                    {openAccordion === programmeIndex && (
                      <div className="curriculum-content">
                        {programme.multiItems?.map((section, sectionIndex) => (
                          <div key={sectionIndex} className="pb-4">
                            {section.title && (
                              <div className="program-overlay-row d-flex">
                                <i className="feather-chevron-right mt-2 me-3 "></i>
                                <span className="main-sub-ti  mb-2">
                                  {FirstLetterUp(section.title)}
                                </span>
                              </div>
                            )}

                            {section.desc && (
                              <p className=" ps-5">
                                {FirstLetterUp(section.desc)}
                              </p>
                            )}

                            {section.list && (
                              <ul className="rbt-list-style-1 ps-5">
                                {section.list.map((value, listIndex) => (
                                  <li key={listIndex} className="mt-0 pt-0">
                                    <i className="feather-check"></i>
                                    <span
                                      className="text-start "
                                      dangerouslySetInnerHTML={{
                                        __html: value,
                                      }}
                                    />
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </>
      )}

      {activeMain === "curriculum" && (
        <div className="curriculum-wrapper">
          {curriculumTabs.map((item, index) => (
            <div className="curriculum-item" key={index}>
              <div
                className="curriculum-header"
                onClick={() =>
                  setOpenAccordion(openAccordion === index ? null : index)
                }
              >
                <p className="text-black acc-ti">{item.title}</p>
                <span>{openAccordion === index ? "−" : "+"}</span>
              </div>

              {openAccordion === index && (
                <div className="curriculum-content">
                  {item.items.map((batchObj, j) => {
                    const hasValidLink =
                      typeof batchObj === "object" &&
                      batchObj !== null &&
                      (typeof batchObj.link === "string" || typeof batchObj.link === "number");
                    return hasValidLink ? (
                      <p
                        key={j}
                        className="batch-link"
                        onClick={() => navigateToBatch(batchObj.link)}
                      >
                        {batchObj.year || batchObj} →
                      </p>
                    ) : (
                      <p key={j} className="batch-item">
                        {typeof batchObj === "string" ? batchObj : batchObj?.year}
                      </p>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProgrammesMbl;