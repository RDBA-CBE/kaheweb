"use client";

import InnerBanner from "../common-components/InnerBanner";
import Breadcrumb from "../common-components/BreadCrumb";
import Sidebar from "../common-components/Sidebar";
import PaginationTable from "../Components/PaginationTable";
import data from "@/JSON/About/ExecutiveCouncil.json";
import commiteeData from "@/JSON/About/commitee.json";
import { about } from "@/JSON/ACADEMIC/Overview";

const ExecutiveCouncil = () => {
  const bannerCon = data?.bannerCon || {
    ...commiteeData?.statutaryCommitee?.bannerCon,
    title: data?.title || "Executive Council",
  };

  const breadcrumbItems = [
    { label: "Statutory Committees", href: "statutory-committees" },
    { label: "Executive Council" },
  ];

  return (
    <>
      <InnerBanner data={bannerCon} />
      <Breadcrumb items={breadcrumbItems} />

      <main className="section-wid d-flex gap-4 section-bg1 sta-commitee">
        <div className="rbt-course-details-area w-100">
          <div className="row">
            <div className="col-lg-9">
              <PaginationTable data={data} />
            </div>

            <div className="col-lg-3 px-0 d-none d-lg-block sidebar-pg">
              <div className="course-sidebar sticky-top">
                <div className="inner">
                  <div className="content-item-content">
                    <Sidebar subMenu={about} />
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

export default ExecutiveCouncil;
