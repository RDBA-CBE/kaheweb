"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppContext } from "@/context/Context";

const Sidebar = ({ subMenu }) => {
  const pathname = usePathname();
   const { sidebar, setSidebar } = useAppContext();
  const [openIndex, setOpenIndex] = useState(null);
  const [openSubIndex, setOpenSubIndex] = useState({});

  const normalize = (path = "") => path.replace(/\/+$/, "");
  const formatLink = (link = "") => `/${link.replace(/^\/+/, "")}`;
  const currentPath = normalize(pathname);

  const isActive = (link = "") => currentPath === normalize(formatLink(link));

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  /* ✅ AUTO OPEN ACCORDION IF SUBMENU IS ACTIVE */
  useEffect(() => {
    subMenu?.content?.forEach((item, index) => {
      // first level
      if (item.items?.some((sub) => isActive(sub.link))) {
        setOpenIndex(index);
      }

      // second level (Science & Humanities children)
      item.items?.forEach((sub, subIndex) => {
        if (sub.item?.some((child) => isActive(child.link))) {
          setOpenIndex(index); // open parent
          setOpenSubIndex((p) => ({
            ...p,
            [`${index}-${subIndex}`]: true, // open second level
          }));
        }
      });
    });
  }, [currentPath, subMenu]);

  return (
    <div className="content-item-content in-sidebar">
      <h3 className="main-sub-ti mb-3">{subMenu.title}</h3>
      <div className="rbt-widget-details has-show-more">
        <ul className="has-show-more-inner-content rbt-course-details-list-wrapper">
          {subMenu?.content?.map((item, index) => {
            const hasSubmenu = item.items && item.items.length > 0;
            const isOpen = openIndex === index;

            return (
              <li
                key={index}
                className="my-0 py-0 d-flex flex-column"
                onClick={() => {
                  if (!hasSubmenu && item.link) {
                    window.location.href = formatLink(item.link);
                  } else {
                    toggleAccordion(index);
                  }
                }}
                style={{ cursor: !hasSubmenu ? "pointer" : "default" }}
              >
                {/* HEADER */}
                {hasSubmenu ? (
                  <button
                    type="button"
                    className={`research-acc-header bg-none w-100 px-3 ${
                      isOpen ? "active" : ""
                    }`}
                    onClick={() => toggleAccordion(index)}
                  >
                    <span
                      style={{ color: "#333" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleAccordion(index);
                      }}
                    >
                      {/* <Link
                        href={item.link ? formatLink(item.link) : "#"}
                        
                      > */}
                      {item.category}
                      {/* </Link> */}
                    </span>

                    <span className="research-acc-icon">
                      <i className="feather-chevron-down"></i>
                    </span>
                  </button>
                ) : (
                  <span
                    className={`d-block px-3 py-4 w-100 ${
                      isActive(item.link) ? "active" : ""
                    }`}
                  >
                    {item.category}
                  </span>
                )}

                {/* BODY */}
                {hasSubmenu && (
                  <div
                    className="research-acc-body p-0"
                    style={{ display: isOpen ? "block" : "none" }}
                  >
                    <ul className="ms-2">
                      {item.items.map((sub, subIndex) => {
                        const hasSubChild = sub.item?.length > 0;
                        const subKey = `${index}-${subIndex}`;
                        const isSubOpen = openSubIndex[subKey];

                        return (
                          <li
                            key={subIndex}
                            className="my-0 py-0 d-flex flex-column"
                          >
                            {hasSubChild ? (
                              <button
                                type="button"
                                className={`research-acc-header bg-none w-100 px-3 ${
                                  isSubOpen ? "active" : ""
                                }`}
                                onClick={() =>
                                  setOpenSubIndex((p) => ({
                                    ...p,
                                    [subKey]: !p[subKey],
                                  }))
                                }
                              >
                                <span style={{ color: "#333" }}>
                                  {sub.name}
                                </span>
                                <span className="research-acc-icon">
                                  <i className="feather-chevron-down" />
                                </span>
                              </button>
                            ) : (
                              <span
                                className={`d-block px-3 py-4 w-100 ${
                                  isActive(sub.link) ? "active" : ""
                                }`}
                              >
                                <Link
                                  href={formatLink(sub.link)}
                                  onClick={() => setSidebar(false)}
                                >
                                  {sub.name}
                                </Link>
                              </span>
                            )}

                            {hasSubChild && (
                              <div
                                className="research-acc-body p-0"
                                style={{
                                  display: isSubOpen ? "block" : "none",
                                }}
                              >
                                <ul className="ms-3">
                                  {sub.item.map((child, cIndex) => (
                                    <li key={cIndex} className="my-0 py-0">
                                      <span
                                        className={`d-block px-3 py-3 w-100 ${
                                          isActive(child.link) ? "active" : ""
                                        }`}
                                      >
                                        <Link
                                          href={formatLink(child.link)}
                                          onClick={() => setSidebar(false)}
                                        >
                                          {child.name}
                                        </Link>
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
