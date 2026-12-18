import Link from "next/link";
import React from "react";
import { getLinkTarget } from "@/utils/functions.utils";

const MobileMenuList = ({ items, activeKeys, toggleKey, level = 1, onNavigate }) => {
  return (
    <ul className={`mobile-level-${level}`}>
      {items.map((item, i) => {
        const hasSubMenu = item.children || item.sub_children;

        return (
          <li
            key={i}
            className={hasSubMenu ? "has-submenu has-menu-child-item" : ""}
          >
            <Link
              href={item.link || "#"}
              target={!hasSubMenu ? getLinkTarget(item.link, item.target) : undefined}
              onClick={(e) => {
                if (hasSubMenu) {
                  e.preventDefault();
                  toggleKey(item.title);
                } else {
                  onNavigate && onNavigate();
                }
              }}
              className={activeKeys.includes(item.title) ? "open" : ""}
            >
              {item.title}
              {hasSubMenu && <i className="feather-chevron-down"></i>}
            </Link>

            {hasSubMenu && (
              <div
                className={`submenu-wrapper ${
                  activeKeys.includes(item.title) ? "d-block" : "d-none"
                }`}
              >
                <MobileMenuList
                  items={item.sub_children || item.children}
                  activeKeys={activeKeys}
                  toggleKey={toggleKey}
                  level={level + 1}
                  onNavigate={onNavigate}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};


export default MobileMenuList;
