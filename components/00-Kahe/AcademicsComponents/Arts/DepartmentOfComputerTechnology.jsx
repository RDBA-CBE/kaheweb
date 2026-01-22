"use client";

import BreadCrumb from "@/components/00-Kahe/common-components/BreadCrumb";
// import MenuData from "@/data/kahe/MegaMenu.json";
// import BreadcrumbImage from "../../../../../public/images/Kahe/breadcrumb/banner-inner1.jpg";
// import CourseData from "../../../../../data/course-details/courseData.json";
import TabInnerSection from "@/components/00-Kahe/Components/TabInnerSection";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import data from "../../../../JSON/ACADEMIC/Arts/dept_of_ct.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import SidebarCopy from "../../common-components/Sidebar2";
import { Provider } from "react-redux";
import Context from "@/context/Context";
import Store from "@/redux/store";
import { useEffect, useRef } from "react";

console.log("data", data);

const DepartmentOfComputerTechnology = () => {

  const isRefreshing = useRef(false);

  const breadcrumbItems = [
    { label: "Academics", href: `academics` },
    {
      label: "Arts, Science, Commerce and Management",
      href: `academics/arts-science-and-humanities/`,
    },

    { label: "Department of Computer Technology" },
  ];

  useEffect(() => {
    return () => {
      // Detect page reload
      const navigation = performance.getEntriesByType("navigation")[0];

      const isReload = navigation?.type === "reload";

      if (!isReload) {
        console.log("🧹 Page left (route change) → clearing localStorage");
        localStorage.removeItem("activeMenu");
      } else {
        console.log("🔄 Page refreshed → keeping localStorage");
      }
    };
  }, []);

  return (
    <>
      <Provider store={Store}>
        <Context>
          <InnerBanner data={data} />
          <BreadCrumb items={breadcrumbItems} />

          <main className="d-flex pt-5 px-0 mx-0">
            <div className="rbt-course-details-area w-100">
              <div className="row mx-0 px-0">
                <div className="col-lg-12 px-0">
                  <TabInnerSection
                    tabSections={data.tabs}
                    tabContent={data.tabContent}
                  />
                </div>

                {/* <div className="col-lg-3 px-0 d-none d-lg-block">
                       <div className="course-sidebar sticky-top rbt-shadow-box rbt-gradient-border ">
                         <div className="inner">
                           <div className="content-item-content">
                             <Sidebar subMenu={subMenu} />
                           </div>
                         </div>
                       </div>
                     </div> */}
              </div>
            </div>
          </main>

          <SidebarCopy subMenu={subMenu} />
        </Context>
      </Provider>
    </>
  );
};

export default DepartmentOfComputerTechnology;
