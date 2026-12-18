"use client"

import TabInnerSection from "@/components/00-Kahe/Components/TabInnerSection";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import data from "../../../../JSON/ACADEMIC/Arts/dept_of_astrology.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import BreadCrumb from "@/components/00-Kahe/common-components/BreadCrumb";
import SidebarCopy from "../../common-components/Sidebar2";
import { Provider } from "react-redux";
import Context from "@/context/Context";
import Store from "@/redux/store";

const DeptOfAstrology = () => {
  const breadcrumbItems = [
    { label: "Academics", href: "academics" },
    {
      label: "Arts, Science, Commerce and Management",
      href: "academics/arts-science-and-humanities/",
    },
    { label: "Department of Astrology" },
  ];

  return (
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
            </div>
          </div>
        </main>

        <SidebarCopy subMenu={subMenu} />
      </Context>
    </Provider>
  );
};

export default DeptOfAstrology;
