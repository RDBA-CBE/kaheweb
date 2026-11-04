
"use client";

import { Provider } from "react-redux";
import Store from "@/redux/store";
import Context from "@/context/Context";

import InnerBanner from "../common-components/InnerBanner";
import StickyBreadcrumb from "../common-components/StickyNavBan";
import Sidebar2 from "../common-components/Sidebar2";

import { subMenu } from "@/JSON/ACADEMIC/Overview";
import data from "../../../JSON/ACADEMIC/regulation.json";

// New Academic Regulations Tabs Component
import AcademicRegulationsTabs from "../Components/AcademicRegulationsTabs";

const AcademicRegulationPage = () => {
  const breadcrumbItems = [
    {
      label: "Academics",
      href: "/kahe/academics",
    },
    {
      label: "Regulations",
    },
  ];

  return (
    <>
      <Provider store={Store}>
        <Context>
          {/* Existing Inner Banner */}
          <InnerBanner data={data?.bannerCon} />

          {/* Existing Breadcrumb */}
          <StickyBreadcrumb items={breadcrumbItems} />

          {/* Academic Regulations */}
          <section className="section-wid">
            <div style={{ padding: "50px 0" }}>
              <h2 className="decor-ti">
                Academic Regulations
              </h2>

              <AcademicRegulationsTabs />
            </div>
          </section>

          {/* Existing Sidebar */}
          <Sidebar2 subMenu={subMenu} />
        </Context>
      </Provider>
    </>
  );
};

export default AcademicRegulationPage;
