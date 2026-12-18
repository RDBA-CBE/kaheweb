"use client";

import BreadCrumb from "@/components/00-Kahe/common-components/BreadCrumb";
import TabInnerSection from "@/components/00-Kahe/Components/TabInnerSection";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import data from "@/JSON/ACADEMIC/Engineering/dept_of_computer_science_business_systems.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import Sidebar2 from "../../common-components/Sidebar2";
import { Provider } from "react-redux";
import Context from "@/context/Context";
import Store from "@/redux/store";

const DepartmentOfComputerScienceBusinessSystems = () => {
  const breadcrumbItems = [
    { label: "Academics", href: "academics" },
    {
      label: "Engineering",
      href: "academics/engineering/",
    },
    { label: "Department of Computer Science and Business Systems" },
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

        <Sidebar2 subMenu={subMenu} />
      </Context>
    </Provider>
  );
};

export default DepartmentOfComputerScienceBusinessSystems;
