"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppContext } from "@/context/Context";
import {
  formatSidebarLink,
  getLinkTarget,
  isSidebarPathActive,
  syncDepartmentActiveMenu,
} from "@/utils/functions.utils";

/**
 * Shared 3-level accordion menu list used by both inline Sidebar and Quick Links Sidebar2.
 */
const SidebarMenuList = ({ subMenu }) => {
  const pathname = usePathname();
  const { setSidebar } = useAppContext();
  const [openIndex, setOpenIndex] = useState(null);
  const [openSubIndex, setOpenSubIndex] = useState({});

  const currentPath = (pathname || "").replace(/\/+$/, "");

  const toggleAccordion = (index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  useEffect(() => {
    setOpenIndex(null);
    setOpenSubIndex({});

    subMenu?.content?.forEach((item, index) => {
      if (
        isSidebarPathActive(currentPath, item.link) ||
        item.items?.some((sub) => isSidebarPathActive(currentPath, sub.link))
      ) {
        setOpenIndex(index);
      }

      item.items?.forEach((sub, subIndex) => {
        if (
          isSidebarPathActive(currentPath, sub.link) ||
          sub.item?.some((child) => isSidebarPathActive(currentPath, child.link))
        ) {
          setOpenIndex(index);
          setOpenSubIndex((prev) => ({
            ...prev,
            [`${index}-${subIndex}`]: true,
          }));
        }
      });
    });
  }, [currentPath, subMenu]);

  const handleLinkClick = (title, link) => {
    syncDepartmentActiveMenu(title, link);
    setSidebar(false);
  };

  return (
    <ul className="has-show-more-inner-content rbt-course-details-list-wrapper">
      {subMenu?.content?.map((item, index) => {
        const hasSubmenu = item.items && item.items.length > 0;
        const isOpen = openIndex === index;

        return (
          <li key={index} className="my-0 py-0 d-flex flex-column">
            {hasSubmenu ? (
              <button
                type="button"
                className={`research-acc-header bg-none w-100 px-3 ${
                  isOpen ? "active" : ""
                }`}
                onClick={() => toggleAccordion(index)}
              >
                <span style={{ color: "#333" }}>{item.category}</span>
                <span className="research-acc-icon">
                  <i className="feather-chevron-down" />
                </span>
              </button>
            ) : (
              <span
                className={`d-block px-3 py-4 w-100 ${
                  isSidebarPathActive(currentPath, item.link) ? "active" : ""
                }`}
              >
                <Link
                  href={formatSidebarLink(item.link)}
                  target={getLinkTarget(item.link, item.target)}
                  onClick={() => handleLinkClick(item.category, item.link)}
                  className="d-block w-100"
                >
                  {item.category}
                </Link>
              </span>
            )}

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
                              setOpenSubIndex((prev) => ({
                                ...prev,
                                [subKey]: !prev[subKey],
                              }))
                            }
                          >
                            <span style={{ color: "#333" }}>{sub.name}</span>
                            <span className="research-acc-icon">
                              <i className="feather-chevron-down" />
                            </span>
                          </button>
                        ) : (
                          <span
                            className={`d-block px-3 py-4 w-100 ${
                              isSidebarPathActive(currentPath, sub.link)
                                ? "active"
                                : ""
                            }`}
                          >
                            <Link
                              href={formatSidebarLink(sub.link)}
                              target={getLinkTarget(sub.link, sub.target)}
                              onClick={() => handleLinkClick(sub.name, sub.link)}
                              className="d-block w-100"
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
                                      isSidebarPathActive(
                                        currentPath,
                                        child.link
                                      )
                                        ? "active"
                                        : ""
                                    }`}
                                  >
                                    <Link
                                      href={formatSidebarLink(child.link)}
                                      target={getLinkTarget(
                                        child.link,
                                        child.target
                                      )}
                                      onClick={() =>
                                        handleLinkClick(child.name, child.link)
                                      }
                                      className="d-block w-100"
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
  );
};

export default SidebarMenuList;
