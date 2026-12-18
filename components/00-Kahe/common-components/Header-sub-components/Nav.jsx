"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import { useState, useEffect } from "react";
import { getLinkTarget } from "@/utils/functions.utils";

import MenuData from "../../../../data/kahe/MegaMenu.json";

// import addImage from "../../../../public/images/service/mobile-cat.jpg";
import addImage from "../../../../public/images/banner/co-men.png";

const Nav = () => {
  const [activeMenuItem, setActiveMenuItem] = useState(null);
  const [activeSub, setActiveSub] = useState(null);
  const [activeChild, setActiveChild] = useState(null);
  const [activeChildMenu, setActiveChildMenu] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [disableHover, setDisableHover] = useState(false);

  const pathname = usePathname();

  const isActive = (href) => pathname.startsWith(href);

  // Detect mobile screen
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 992); // Adjust breakpoint as needed
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const toggleMenuItem = (item) => {
    if (activeMenuItem == item) {
      setActiveMenuItem(null);
      setActiveSub(null);
      setActiveChild(null);
      setActiveChildMenu(null);
    } else {
      setActiveMenuItem(item);
      setActiveSub(null);
      setActiveChild(null);
      setActiveChildMenu(null);
    }
  };

  const toggleSubMenu = (item) => {
    if (activeSub == item) {
      setActiveSub(null);
      setActiveChild(null);
      setActiveChildMenu(null);
    } else {
      setActiveSub(item);
      setActiveChild(null);
      setActiveChildMenu(null);
    }
  };

  const toggleChildMenu = (childItem) => {
    if (activeChildMenu == childItem) {
      setActiveChildMenu(null);
    } else {
      setActiveChildMenu(childItem);
    }
  };

  const closeAllMenus = () => {
    setDisableHover(true);
    setActiveMenuItem(null);
    setActiveSub(null);
    setActiveChild(null);
    setActiveChildMenu(null);
    setTimeout(() => {
      setDisableHover(false);
    }, 1000);
  };

  // Hover handlers for desktop
  const handleSubMenuHover = (item) => {
    if (!isMobile) {
      setActiveSub(item);
      setActiveChild(null);
      setActiveChildMenu(null);
    }
  };

  const handleChildHover = (child) => {
    if (!isMobile) {
      setActiveChild(child);
      if (child.children || child.sub_children) {
        setActiveChildMenu(child.title);
      } else {
        setActiveChildMenu(null);
      }
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      setActiveSub(null);
      setActiveChild(null);
      setActiveChildMenu(null);
    }
  };

  const logMenuClick = (level, item, isStore = false) => {
    console.log("🟢 MENU CLICKED");
    console.log("Level :", level); // main | sub | child | grandchild
    console.log("Title :", item?.title || item?.menuTitle);
    console.log("Link  :", item?.link);
    console.log("Full Data :", item);

    if (item?.title === "Department of Cyber Security" && !isStore) {
      localStorage.setItem("activeMenu", "cyber");

      // 🔥 notify same-page listeners
      window.dispatchEvent(new Event("activeMenuChanged"));
    }

    if (item?.title === "Department of Cognitive Systems" && !isStore) {
      localStorage.setItem("activeMenu", "cognitive");
      window.dispatchEvent(new Event("activeMenuChanged"));
    }

    if (item?.title === "Department of Commerce with Computer Applications" && !isStore) {
      localStorage.setItem("activeMenu", "bcomCA");
      window.dispatchEvent(new Event("activeMenuChanged"));
    }

     if (item?.title === "Department of Commerce with IT" && !isStore) {
      localStorage.setItem("activeMenu", "bcomIT");
      window.dispatchEvent(new Event("activeMenuChanged"));
    }

     if (item?.title === "Department of Professional Accounting" && !isStore) {
      localStorage.setItem("activeMenu", "bcomPA");
      window.dispatchEvent(new Event("activeMenuChanged"));
    }

     if (item?.title === "Department of Business Process Service" && !isStore) {
      localStorage.setItem("activeMenu", "bcomBPS");
      window.dispatchEvent(new Event("activeMenuChanged"));
    }

     if (item?.title === "Department of International Accounting and Finance" && !isStore) {
      localStorage.setItem("activeMenu", "bcomIAF");
      window.dispatchEvent(new Event("activeMenuChanged"));
    }

    if (item?.title === "Department of Financial Analytics" && !isStore) {
      localStorage.setItem("activeMenu", "bcomFA");
      window.dispatchEvent(new Event("activeMenuChanged"));
    }
  };

  const showThreeCols =
    activeSub && activeSub.children && activeSub.children.length > 0;

  return (
    <>
      <style jsx>{`
        .with-megamenu.disable-hover:hover .rbt-megamenu {
          opacity: 0 !important;
          visibility: hidden !important;
          transform: translateY(-10px) !important;
        }
        .with-megamenu.force-open .rbt-megamenu {
          opacity: 1 !important;
          visibility: visible !important;
          transform: translateY(0) !important;
        }
      `}</style>
      <nav className="mainmenu-nav">
        <ul className="mainmenu">
          {MenuData.menuData.map((menu, index) => {
            const isOpen = activeMenuItem === menu.menuType;
            const currentMenuItems = menu.menuItems || [];

            return (
              <li
                key={index}
                className={`with-megamenu ${
                  menu.hasMenuChild ? "has-menu-child-item" : ""
                } ${menu.hasPositionStatic ? "position-static" : ""} ${
                  isOpen ? "force-open" : ""
                } ${disableHover ? "disable-hover" : ""}`}
                onMouseEnter={() => {
                  if (!isMobile && !disableHover) {
                    setActiveMenuItem(menu?.menuType);

                    // 🔥 RESET PREVIOUS MENU STATES
                    setActiveSub(null);
                    setActiveChild(null);
                    setActiveChildMenu(null);
                  }
                }}
                onMouseLeave={() => {
                  if (!isMobile && !disableHover) {
                    setActiveMenuItem(null);
                    setActiveSub(null);
                    setActiveChild(null);
                    setActiveChildMenu(null);
                  }
                }}
              >
                {/* TOP LEVEL BUTTON */}
                <Link
                  className={`${isOpen ? "open" : ""}`}
                  href={menu.link ? menu.link : "#"}
                  target={getLinkTarget(menu.link, menu.target, "_self")}
                  onClick={() => {
                    logMenuClick("MAIN MENU", menu);
                    isMobile && toggleMenuItem(menu.menuType);
                  }}
                >
                  {menu.menuTitle}
                  {menu.hasMenuChild && (
                    <i className="feather-chevron-down"></i>
                  )}
                </Link>

                {/* MEGA MENU WRAPPER */}
                {menu.hasMegamenu && (
                  <div
                    className={`rbt-megamenu ${
                      menu?.desc && menu?.src
                        ? showThreeCols
                          ? "grid-item-3"
                          : "grid-item-2"
                        : showThreeCols
                          ? "grid-item-3"
                          : "grid-item-1"
                    } ${isOpen ? "active d-block" : ""}`}
                    onMouseLeave={() => {}}
                    onClick={(e) => {
                      if (e.target.tagName === "A" || e.target.closest("a")) {
                        closeAllMenus();
                      }
                    }}
                  >
                    <div className="wrapper">
                      <div className="row row--15">
                        {/* COLUMN 1 — MAIN ITEMS */}
                        <div
                          className={`single-mega-item ${
                            menu?.desc && menu?.src
                              ? showThreeCols
                                ? "col-lg-4 col-xl-4 col-xxl-4"
                                : "col-lg-6 col-xl-6 col-xxl-6"
                              : showThreeCols
                                ? "col-lg-6 col-xl-6 col-xxl-6"
                                : "col-lg-12 col-xl-12 col-xxl-12"
                          }`}
                        >
                          <ul className="mega-menu-item">
                            {currentMenuItems.map((item, i) => (
                              <li
                                key={i}
                                className={
                                  item.children
                                    ? "has-submenu has-menu-child-item"
                                    : ""
                                }
                                onMouseEnter={() => handleSubMenuHover(item)}
                              >
                                <Link
                                  className={`${
                                    activeSub === item ? "open active" : ""
                                  }`}
                                  href={item.link}
                                  target={getLinkTarget(item.link, item.target, "_self")}
                                  onClick={(e) => {
                                    logMenuClick("SUB MENU", item);
                                    if (isMobile && item.children) {
                                      e.preventDefault();
                                      toggleSubMenu(item);
                                    } else {
                                      closeAllMenus();
                                    }
                                  }}
                                >
                                  {item.title}
                                  {item.children && (
                                    <i className="feather-chevron-right ms-2"></i>
                                  )}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* COLUMN 2 — SUBMENU LIST */}
                        <div
                          className={`single-mega-item ${
                            menu?.desc && menu?.src
                              ? showThreeCols
                                ? "col-lg-4 col-xl-4 col-xxl-4 active d-block"
                                : "d-none"
                              : showThreeCols
                                ? "col-lg-6 col-xl-6 col-xxl-6 active d-block"
                                : "d-none"
                          }`}
                        >
                          {activeSub?.children && (
                            <ul className="mega-menu-item submenu-list">
                              {activeSub.children.map((child, idx) => (
                                <li
                                  key={idx}
                                  className={
                                    child.children || child.sub_children
                                      ? "has-submenu has-menu-child-item position-relative"
                                      : ""
                                  }
                                  onMouseEnter={() => handleChildHover(child)}
                                >
                                  <Link
                                    className={`${child.title} ${
                                      activeChildMenu === child.title
                                        ? "open"
                                        : ""
                                    }`}
                                    href={child.link}
                                    target={getLinkTarget(child.link, child.target, "_self")}
                                    onClick={(e) => {
                                      logMenuClick("CHILD MENU", child, true);
                                      // if (
                                      //   child?.children ||
                                      //   child?.sub_children
                                      // ) {
                                      //   e.preventDefault();
                                      //   toggleChildMenu(child.title);
                                      // } else {
                                      closeAllMenus();
                                      // }
                                    }}
                                  >
                                    {child.title}
                                    {(child.children || child.sub_children) && (
                                      <i className="feather-chevron-right ms-2"></i>
                                    )}
                                  </Link>

                                  {/* CHILD SUBMENU */}
                                  {(child.children || child.sub_children) && (
                                    <ul
                                      className={`mega-menu-item submenu-list child-submenu ${
                                        activeChildMenu === child.title
                                          ? "active d-block"
                                          : "d-none"
                                      }`}
                                    >
                                      {(
                                        child.children || child.sub_children
                                      )?.map((grand, g) => (
                                        <li key={g}>
                                          <Link
                                            href={grand.link}
                                            onClick={() => {
                                              logMenuClick(
                                                "GRAND CHILD",
                                                grand,
                                              );
                                              setActiveChild(grand);
                                              closeAllMenus();
                                            }}
                                            target={getLinkTarget(grand.link, grand.target, "_self")}
                                          >
                                            {grand.title}
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {/* COLUMN 3 — IMAGE & CONTENT */}
                        {menu?.desc && menu?.src ? (
                          <div
                            className={`single-mega-item ${
                              showThreeCols
                                ? "col-lg-4 col-xl-4 col-xxl-4"
                                : "col-lg-6 col-xl-6 col-xxl-6"
                            }`}
                          >
                            <div className="rbt-ads-wrapper fade-smooth">
                              <h6 className="sub-dd-ti">
                                {activeChild?.title ||
                                  activeSub?.title ||
                                  menu.menuTitle}
                              </h6>

                              <p className="sub-dd-p">
                                {activeChild?.desc ||
                                  activeSub?.desc ||
                                  menu.desc ||
                                  "Explore more details related to this section."}
                              </p>

                              <Link
                                className="d-block"
                                href={
                                  activeChild?.link || activeSub?.link || "#"
                                }
                                target={getLinkTarget(
                                  activeChild?.link || activeSub?.link,
                                  activeChild?.target || activeSub?.target
                                )}
                              >
                                <Image
                                  src={
                                    activeChild?.src ||
                                    activeSub?.src ||
                                    menu.src ||
                                    addImage
                                  }
                                  alt="Menu Banner"
                                  width={400}
                                  height={300}
                                />
                              </Link>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
};
export default Nav;
