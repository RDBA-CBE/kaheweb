"use client";

import InnerBanner from "../common-components/InnerBanner";
import data from "../../../JSON/About/commitee.json";
import Sidebar from "../common-components/Sidebar";
import { NonStatutoryCommitee } from "@/JSON/ACADEMIC/Overview";
import ListStyle from "../Components/ListStyle";
import { FirstLetterUp } from "@/utils/functions.utils";
import Breadcrumb from "../common-components/BreadCrumb";

const Ombudsperson = () => {
  console.log("data", data);

  const commiteeData = data?.Ombudsperson;
  const breadcrumbItems = [
    { label: "Non Statutory Committees", href: "non-statutory-committees" },
    { label: "Ombudsperson" },
  ];
  return (
    <>
      <InnerBanner data={commiteeData?.bannerCon} />
      <Breadcrumb items={breadcrumbItems} />


      <main className="section-wid d-flex gap-4 section-bg1 sta-commitee">
        <div className="rbt-course-details-area w-100">
          <div className="row">
            <div className="col-lg-9">
              <div>
                <h2
                  className="decor-ti"
                  dangerouslySetInnerHTML={{
                    __html: FirstLetterUp(commiteeData?.title),
                  }}
                ></h2>
              </div>

              <div className="d-flex justify-content-between flex-wrap omb-sec py-4">
                <div className="omb-item1">
                  <div>
                    <span>Name : </span>
                    <a href={commiteeData.content[0].url} target="_blank">
                      <span
                        className="main-sub-ti mb-4"
                        dangerouslySetInnerHTML={{
                          __html: FirstLetterUp(commiteeData.content[0].title),
                        }}
                      ></span>
                    </a>
                  </div>
                  <p>
                    <span>Email : </span>
                    <a href="mailto:ombudsperson@kahedu.edu.in">
                      {commiteeData.content[0].email}
                    </a>
                  </p>
                </div>
                {/* <div className="omb-item2">
                  <img src="/images/Kahe/Innerpages/Ombudsperson.jpg" alt="" />
                </div> */}
              </div>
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

export default Ombudsperson;
