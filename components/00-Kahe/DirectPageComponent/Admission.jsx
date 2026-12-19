
"use client";

import InnerBanner from "../common-components/InnerBanner";
import RowContent from "../Components/RowContent";
import data from "../../../JSON/Admission/overview.json";
import AboutOverview from "../Components/AboutOverview";
import StickyBreadcrumb from "../common-components/StickyNavBan";
import { Provider } from "react-redux";
import Context from "@/context/Context";
import Store from "@/redux/store";
import Sidebar2 from "../common-components/Sidebar2";
import { Admissions } from "@/JSON/ACADEMIC/Overview";
import OtherEnquiries from "./OtherEnquiries";

const Admission = () => {
  const admission = data.admissionOverview;

  const breadcrumbItems = [
    { label: "Admissions", href: "admissions" }
  ];

  return (
    <>
      <Provider store={Store}>
        <Context>
          <InnerBanner data={admission?.bannerCon} />

          <section className="bg-white breadcrumb sticky-top">
            <StickyBreadcrumb items={breadcrumbItems} />
          </section>

          <AboutOverview data={admission?.admission} />

          {/* Information Centres - Hidden by default */}
          {admission?.informationCentres?.visible === true && (
            <div className="section-wid section-bg1">
              <RowContent data={admission?.informationCentres} />
            </div>
          )}

          {/* Looking for something else? */}
          <OtherEnquiries data={admission?.otherEnquiries} />

          <Sidebar2 subMenu={Admissions} />
        </Context>
      </Provider>
    </>
  );
};

export default Admission;
