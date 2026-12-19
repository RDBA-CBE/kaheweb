"use client";

import React, { useEffect } from "react";
import { useAppContext } from "@/context/Context";
import SidebarMenuList from "./SidebarMenuList";

const Sidebar2 = ({ subMenu }) => {
  const { sidebar, setSidebar } = useAppContext();

  /* Lock body scroll while quick-links drawer is open */
  useEffect(() => {
    document.body.style.overflow = sidebar ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebar]);

  return (
    <div
      className={`inner-sidebar popup-mobile-menu kahe ${
        sidebar ? "active" : ""
      } sidebar-pg`}
    >
      <div className="backdrop" onClick={() => setSidebar(false)} />

      <div className="inner-wrapper">
        <div className="inner-top">
          <div className="content-item-content in-sidebar">
            <div className="rbt-widget-details has-show-more">
              <div className="content">
                {subMenu?.title && (
                  <h6 className="sidebar-title">{subMenu.title}</h6>
                )}
                <div className="rbt-btn-close">
                  <button
                    className="close-button rbt-round-btn"
                    onClick={() => setSidebar(false)}
                  >
                    <i className="feather-x" />
                  </button>
                </div>
              </div>

              <SidebarMenuList subMenu={subMenu} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar2;
