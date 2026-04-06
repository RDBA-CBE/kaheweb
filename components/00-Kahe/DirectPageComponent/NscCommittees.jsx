"use client";

import InnerBanner from "../common-components/InnerBanner";
import Commitee from "../Components/About/Commitee";
import data from "../../../JSON/About/commitee.json";
import Sidebar from "../common-components/Sidebar";
import { NonStatutoryCommitee } from "@/JSON/ACADEMIC/Overview";
import ListStyle from "../Components/ListStyle";
import { FirstLetterUp } from "@/utils/functions.utils";
import Breadcrumb from "../common-components/BreadCrumb";

const NscCommittees = () => {
  console.log("data", data);

  const commiteeData = data?.NscCommittees;
  const breadcrumbItems = [
    { label: "Non Statutory Committees", href: "non-statutory-committees" },
    { label: "Committees" },
  ];
  return (
    <>
      <InnerBanner data={commiteeData?.bannerCon} />
      <Breadcrumb items={breadcrumbItems} />


      <main className="section-wid d-flex gap-4 section-bg1 sta-commitee" >
        <div className="rbt-course-details-area w-100">
          <div className="row ">
            <div className="col-lg-9">

              <ListStyle data={commiteeData} />
            </div>

            <div className="col-lg-3 px-0 d-none d-lg-block sidebar-pg">
              <div className="course-sidebar sticky-top">
                <div className="inner">
                  <div className="content-item-content">
                    <Sidebar subMenu={NonStatutoryCommitee} />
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

export default NscCommittees;
