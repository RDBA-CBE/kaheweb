"use client";

import { CampusLife } from "@/JSON/ACADEMIC/Overview";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import Sidebar from "../common-components/Sidebar";
import data from "../../../JSON/campus/national-cadet-corps.json";
import ImageLink from "../Components/ImageLink";
import CampusTabInnerSec from "./CampusTabInnerSec";
import Breadcrumb from "../common-components/BreadCrumb";

export const metadata = {
  title: "Karpagam Academy of Higher Education - Deemed to be University",
  description: "Karpagam Academy of Higher Education (KAHE) offers a wide range of UG, PG &amp; research programs in Engineering, Arts &amp; Science, Management, Architecture, and Pharmacy.",
};

const NCCCom = () => {
  const Campus = data;

  const breadcrumbItems = [
    { label: "Campus Life", href: "campus-life" },
    { label: "Yugadya Swachh Bharat / NCC / NSS / YRC" , href:"campus-life/yugadya-swachh-bharat-ncc-nss"},
    { label: "National Cadet Corps" }
  ];

  return (
    <>
      <InnerBanner data={Campus?.bannerCon} />
      <Breadcrumb items={breadcrumbItems} />

      <main className="section-wid d-flex section-bg1 ">
        <div className="rbt-course-details-area w-100">
          <div className="row g-5">
            <div className="col-lg-9">
              {/* <ImageLink
                data={Campus?.CampusPlacement}
                firstParaLimit={9999}
                firstParaSplit={9999}
              /> */}
              <div className="">
                <CampusTabInnerSec
                  tabSections={Campus.tabs}
                  tabContent={Campus.tabContent}
                />
              </div>
            </div>

            <div className="col-lg-3 px-0 d-none d-lg-block sidebar-pg">
              <div className="course-sidebar sticky-top">
                <div className="inner">
                  <div className="content-item-content">
                    <Sidebar subMenu={CampusLife} />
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

export default NCCCom;
