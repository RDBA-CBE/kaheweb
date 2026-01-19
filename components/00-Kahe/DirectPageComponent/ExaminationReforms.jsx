"use client";

import InnerBanner from "../common-components/InnerBanner";
import data from "../../../JSON/Research/ExaminationReforms.json";

import { Examinations } from "@/JSON/ACADEMIC/Overview";
import ContentCard from "../Components/ContentCard";
import Breadcrumb from "../common-components/BreadCrumb";
import Sidebar from "../common-components/Sidebar";

const ExaminationReforms = () => {
  const research = data;
  console.log("research", research);

  const breadcrumbItems = [
    { label: "Home", href: `/` },
    {
      label: "Examinations",
      href: `/examinations/`,
    },
    {
      label: "Examination Reforms",
      href: `/examinations/examination-reforms/`,
    },
  ];

  return (
    <>
      <InnerBanner data={research?.bannerCon} />

      <Breadcrumb items={breadcrumbItems} />

      <main className="section-wid d-flex section-bg1 ">
        <div className="rbt-course-details-area w-100">
          <div className="row g-5">
            <div className="col-lg-9">
              <section className="sta-commitee">
                <ContentCard data={research?.fundedResearch} />
              </section>
            </div>

            <div className="col-lg-3 px-0 d-none d-lg-block sidebar-pg">
              <div className="course-sidebar sticky-top">
                <div className="inner">
                  <div className="content-item-content">
                    <Sidebar subMenu={Examinations} />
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

export default ExaminationReforms;
