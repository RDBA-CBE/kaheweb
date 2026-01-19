"use client";

import BreadCrumb from "@/components/00-Kahe/common-components/BreadCrumb";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import data from "../../../JSON/ACADEMIC/library.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import { Provider } from "react-redux";
import Context from "@/context/Context";
import Store from "@/redux/store";
import LibraryTab from "../Components/libraryTab";
import Sidebar from "../common-components/Sidebar";

console.log("data", data);

const EngineeringLibrary = () => {
  const breadcrumbItems = [
    { label: "Academics", href: `academics` },
   

    { label: "Library" },
  ];

  return (
    <>
      <Provider store={Store}>
        <Context>
          <InnerBanner data={data} />
          <BreadCrumb items={breadcrumbItems} />

          <main className="section-wid d-flex 0">
            <div className="rbt-course-details-area w-100">
              <div className="row ">
                <div className="col-lg-9 px-0">
                  <LibraryTab
                    tabSections={data.tabs}
                    tabContent={data.tabContent}
                  />
                </div>

                <div className="col-lg-3 px-0 d-none d-lg-block sidebar-pg">
                  <div className="course-sidebar sticky-top">
                    <div className="inner">
                      <div className="content-item-content">
                        <Sidebar subMenu={subMenu} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>

          
        </Context>
      </Provider>
    </>
  );
};

export default EngineeringLibrary;
