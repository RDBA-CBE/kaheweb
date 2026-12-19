"use client";

import React from "react";
import SidebarMenuList from "./SidebarMenuList";

const Sidebar = ({ subMenu }) => {
  return (
    <div className="content-item-content in-sidebar">
      {subMenu?.title && <h3 className="main-sub-ti mb-3">{subMenu.title}</h3>}
      <div className="rbt-widget-details has-show-more">
        <SidebarMenuList subMenu={subMenu} />
      </div>
    </div>
  );
};

export default Sidebar;
