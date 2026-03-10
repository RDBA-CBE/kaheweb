"use client";

import { useAppContext } from "@/context/Context";
import { useState, useEffect, useRef } from "react";
import { Link as ScrollLink, scroller } from "react-scroll";

const TabMenu = ({ sections, DontshowNav }) => {
  const [currentSection, setCurrentSection] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const { sidebar, setSidebar } = useAppContext();

  const didAutoScroll = useRef(false);
  const enableSpy = useRef(false);

  /* ---------------------------------------------------
   * HANDLE ACTIVE MENU CHANGES FROM LOCAL STORAGE
   * --------------------------------------------------- */
  useEffect(() => {
    const handleActiveMenuChange = () => {
      const activeMenu = localStorage.getItem("activeMenu");

      let targetId =
        activeMenu === "cyber" ||
        activeMenu === "cognitive" ||
        activeMenu === "bcomCA" ||
        activeMenu === "bcomIT" ||
        activeMenu === "bcomPA" ||
        activeMenu === "bcomBPS" ||
        activeMenu === "bcomIAF" ||
        activeMenu === "bcomFA"
          ? "programme"
          : activeMenu;

      if (targetId && sections?.some((sec) => sec.id === targetId)) {
        // Scroll to the target section
        setTimeout(() => {
          scroller.scrollTo(targetId, {
            smooth: true,
            duration: 500,
            offset: -180,
          });
          setCurrentSection(targetId);
          enableSpy.current = true;
        }, 300);
      }
    };

    // Listen for the custom event
    window.addEventListener("activeMenuChanged", handleActiveMenuChange);

    return () => {
      window.removeEventListener("activeMenuChanged", handleActiveMenuChange);
    };
  }, [sections]);

  /* ---------------------------------------------------
   * INITIAL AUTO SCROLL (localStorage)
   * --------------------------------------------------- */
  useEffect(() => {
    if (!sections?.length || didAutoScroll.current) return;

    const activeMenu = localStorage.getItem("activeMenu");

    let targetId =
      activeMenu === "cyber" ||
      activeMenu === "cognitive" ||
      activeMenu === "bcomCA" ||
      activeMenu === "bcomIT" ||
      activeMenu === "bcomPA" ||
      activeMenu === "bcomBPS" ||
      activeMenu === "bcomIAF" ||
      activeMenu === "bcomFA"
        ? "programme"
        : activeMenu;

    if (targetId && sections.some((sec) => sec.id === targetId)) {
      didAutoScroll.current = true;

      setTimeout(() => {
        scroller.scrollTo(targetId, {
          smooth: true,
          duration: 500,
          offset: -150,
        });
        setCurrentSection(targetId);
        enableSpy.current = true; // enable spy after auto scroll
      }, 300);
    } else {
      // No auto scroll → allow manual scroll spy
      enableSpy.current = true;
    }
  }, [sections]);

  /* ---------------------------------------------------
   * MANUAL SCROLL SPY (For manual scrolling detection)
   * --------------------------------------------------- */
  useEffect(() => {
    if (!enableSpy.current) return;

    const sectionIds = sections?.map((sec) => sec.id) || [];

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150;

      for (const sectionId of sectionIds) {
        const element = document.getElementById(sectionId);
        if (
          element &&
          scrollPosition >= element.offsetTop &&
          scrollPosition < element.offsetTop + element.offsetHeight
        ) {
          setCurrentSection(sectionId);
          break;
        }
      }

      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);

    // Initial check on mount
    setTimeout(handleScroll, 500);

    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections]);

  // Optional: Also listen for localStorage changes directly
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "activeMenu") {
        const targetId =
          e.newValue === "cyber" ||
          e.newValue === "cognitive" ||
          e.newValue === "bcomCA" ||
          e.newValue === "bcomIT" ||
          e.newValue === "bcomPA" ||
          e.newValue === "bcomBPS" ||
          e.newValue === "bcomIAF" ||
          e.newValue === "bcomFA"
            ? "programme"
            : e.newValue;

        if (targetId && sections?.some((sec) => sec.id === targetId)) {
          setTimeout(() => {
            scroller.scrollTo(targetId, {
              smooth: true,
              duration: 500,
              offset: -180,
            });
            setCurrentSection(targetId);
          }, 300);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [sections]);

  // Handle manual clicks on tabs
  const handleClick = (sectionId) => {
    setCurrentSection(sectionId);
    // Clear any activeMenu from localStorage when manually clicking tabs
    if (
      localStorage.getItem("activeMenu") === "cyber" ||
      localStorage.getItem("activeMenu") === "cognitive" ||
      localStorage.getItem("activeMenu") === "bcomCA" ||
      localStorage.getItem("activeMenu") === "bcomIT" ||
      localStorage.getItem("activeMenu") === "bcomPA" ||
      localStorage.getItem("activeMenu") === "bcomBPS" ||
      localStorage.getItem("activeMenu") === "bcomIAF" ||
      localStorage.getItem("activeMenu") === "bcomFA"
    ) {
      localStorage.removeItem("activeMenu");
    }
  };

  return (
    <nav className={`mainmenu-nav onepagenav ${isScrolled ? "scrolled" : ""}`}>
      <ul className="mainmenu">
        {!DontshowNav && (
          <span className="mobile-menu-bar d-none d-lg-block">
            <div className="hamberger" onClick={() => setSidebar(!sidebar)}>
              <i className="feather-menu"></i>
            </div>
          </span>
        )}

        {sections?.map((sec, i) => (
          <li className={currentSection === sec.id ? "current" : ""} key={i}>
            <ScrollLink
              to={sec.id}
              spy={true}
              smooth={true}
              duration={500}
              offset={-150}
              onSetActive={(id) => {
                console.log("📌 ScrollLink onSetActive:", id);
                setCurrentSection(id);
              }}
              onSetInactive={() => {
                // Optional: Handle when section becomes inactive
              }}
              onClick={() => handleClick(sec.id)}
              style={{ cursor: "pointer" }}
              activeClass="active"
            >
              {sec.label}
            </ScrollLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default TabMenu;
