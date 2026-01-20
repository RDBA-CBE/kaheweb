"use client";

import { Examinations } from "@/JSON/ACADEMIC/Overview";
import data from "../../../JSON/Examination/ExamNotification.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import Sidebar from "../common-components/Sidebar";

import TableCom from "../Components/TableCom";
import Commitee from "../Components/About/Commitee";
import Breadcrumb from "../common-components/BreadCrumb";

export const metadata = {
  title: "Karpagam Academy of Higher Education - Deemed to be University",
  description:
    "Karpagam Academy of Higher Education (KAHE) offers a wide range of UG, PG &amp; research programs in Engineering, Arts &amp; Science, Management, Architecture, and Pharmacy.",
};

const ExamNotification = (props) => {

  const ExambreadcrumbItems = [
    { label: "Home", href: "/" },
   
    { label: "Examination" },
    
  ];

  const ExamNotifybreadcrumbItems = [
    { label: "Home", href: "/" },
   
    { label: "Examination", href: "/examinations" },
    { label: "Examination Notification", href: "/academic/examinations/exam-notification" },
    
  ];

  const { table = true } = props;
  const Examination = data;

  return (
    <>
      <InnerBanner
        data={
          table ? Examination?.bannerCon : Examination?.examinations?.bannerCon
        }
      />

      <Breadcrumb items={table ? ExamNotifybreadcrumbItems : ExambreadcrumbItems} />

      <main className="section-wid d-flex section-bg1 ">
        <div className="rbt-course-details-area w-100">
          <div className="row g-5">
            <div className="col-lg-9">
              {table ? (
                <TableCom data={Examination?.examiNotify} />
              ) : (
                <Commitee data={Examination?.examinations} />
              )}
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

export default ExamNotification;
