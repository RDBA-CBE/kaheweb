"use client";

import React from "react";
import { Provider } from "react-redux";
import Store from "@/redux/store";
import Context from "@/context/Context";
import data from "@/JSON/lms.json";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import Commitee from "@/components/00-Kahe/Components/About/Commitee";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";

import Sidebar from "../common-components/Sidebar";
import Breadcrumb from "../common-components/BreadCrumb";

const LearningManagementSystemLms = () => {
  const breadcrumbItems = [
    { label: "Academics", href: `academics` },
    { label: "Library", href: `/academics/library` },
    { label: "Learning Management System" },
  ];
  return (
    <>
      <Provider store={Store}>
        <Context>
          <InnerBanner data={data?.bannerCon} />
          <Breadcrumb items={breadcrumbItems} />

          <main className="section-wid d-flex section-bg1 ">
            <div className="rbt-course-details-area w-100">
              <div className="row g-5">
                <div className="col-lg-9">
                  <Commitee data={data} />
                </div>

                <div className="col-lg-3 px-0 d-none d-lg-block sidebar-pg">
                  <div className="course-sidebar sticky-top">
                    <div className="inner">
                      <div className="content-item-content">
                        {" "}
                        <Sidebar subMenu={subMenu} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </Context>
      </Provider>
    </>
  );
};

export default LearningManagementSystemLms;
