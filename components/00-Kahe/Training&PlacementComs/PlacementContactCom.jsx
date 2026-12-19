
"use client";

import { Placement } from "@/JSON/ACADEMIC/Overview";
import data from "../../../JSON/Training/Contact.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import Sidebar from "../common-components/Sidebar";
import AddContentCard from "../Components/AddContentCard";
import Breadcrumb from "../common-components/BreadCrumb";
import OtherEnquiries from "../DirectPageComponent/OtherEnquiries";

const PlacementContactCom = () => {
  const Training = data;

  const breadcrumbItems = [
    { label: "Placements", href: "placement" },
    { label: "Contact Details" },
  ];

  return (
    <>
      <InnerBanner data={Training?.bannerCon} />
      <Breadcrumb items={breadcrumbItems} />

      <main className="section-wid d-flex section-bg1">
        <div className="rbt-course-details-area w-100">
          <div className="row g-5">
            <div className="col-lg-9">

              {/* Page Introduction */}
              {Training?.intro && (
                <p className="mb--30">
                  {Training.intro}
                </p>
              )}

              {/* Placement and Admissions Contact Details */}
              <AddContentCard
                data={Training?.placementContact}
              />

              <OtherEnquiries data={Training?.otherEnquiries} insideContainer />

            </div>

            <div className="col-lg-3 px-0 d-none d-lg-block sidebar-pg">
              <div className="course-sidebar sticky-top">
                <div className="inner">
                  <div className="content-item-content">
                    <Sidebar subMenu={Placement} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default PlacementContactCom;
