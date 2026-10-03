"use client";

import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import StickyBreadcrumb from "@/components/00-Kahe/common-components/StickyNavBan";
import Sidebar from "@/components/00-Kahe/common-components/Sidebar";
import TableCom from "@/components/00-Kahe/Components/TableCom";
import { about } from "@/JSON/ACADEMIC/Overview";
import data from "@/JSON/About/antiRaggingARC.json";

const AntiRaggingARCPage = () => {
  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "KAHE Anti-ragging", href: "/kahe-anti-ragging/" },
    { label: "Anti-Ragging Committee (ARC)" },
  ];

  return (
    <>
      <InnerBanner data={data?.bannerCon} />

      <section className="bg-white breadcrumb sticky-top">
        <StickyBreadcrumb items={breadcrumbItems} />
      </section>

      <main className="section-wid d-flex gap-4 py-5 sta-commitee">
        <div className="rbt-course-details-area w-100">
          <div className="row g-5">
            <div className="col-lg-9">
              <TableCom data={data} />
            </div>

            {/* Sidebar */}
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

export default AntiRaggingARCPage;
