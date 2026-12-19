"use client";

import data from "@/JSON/annualReport.json";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import StickyBreadcrumb from "@/components/00-Kahe/common-components/StickyNavBan";
import Sidebar2 from "@/components/00-Kahe/common-components/Sidebar2";
import ContentCard from "@/components/00-Kahe/Components/ContentCard";

const AnnualReportPage = () => {
  const breadcrumbItems = [{ label: "Annual Report" }];

  return (
    <>
      <InnerBanner data={data?.bannerCon} />

      <section className="bg-white breadcrumb sticky-top">
        <StickyBreadcrumb items={breadcrumbItems} />
      </section>

      <main className="section-wid section-bg1">
        <div className="rbt-course-details-area w-100">
          <ContentCard data={data?.annualReport} />
        </div>
      </main>

      <Sidebar2 subMenu={subMenu} />
    </>
  );
};

export default AnnualReportPage;
