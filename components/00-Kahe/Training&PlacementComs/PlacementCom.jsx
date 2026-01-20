"use client";

import { Placement } from "@/JSON/ACADEMIC/Overview";
import data from "../../../JSON/Training/overview.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import Sidebar from "../common-components/Sidebar";
import ImageLink from "../Components/ImageLink";
import YoutubeVideoSection from "../Components/YoutubeVideoSection";
import ImageSlider from "../Components/ImageSlider";
import Breadcrumb from "../common-components/BreadCrumb";

export const metadata = {
  title: "Karpagam Academy of Higher Education - Deemed to be University",
  description:
    "Karpagam Academy of Higher Education (KAHE) offers a wide range of UG, PG &amp; research programs in Engineering, Arts &amp; Science, Management, Architecture, and Pharmacy.",
};

const PlacementCom = () => {
  const Training = data;
  const breadcrumbItems = [{ label: "Placements" }];

  return (
    <>
      <InnerBanner data={Training?.bannerCon} />
      <Breadcrumb items={breadcrumbItems} />

      <main className="section-wid d-flex section-bg1 ">
        <div className="rbt-course-details-area w-100">
          <div className="row g-5">
            <div className="col-lg-9">
              <ImageLink
                data={Training?.Placements}
                firstParaLimit={9999}
                firstParaSplit={9999}
              />

              <section className="section-bg1">
                <ImageSlider data={Training?.recruiters} />
              </section>

              <section className="section-bg1">
                <YoutubeVideoSection data={Training?.testimonials} />
              </section>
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

export default PlacementCom;
