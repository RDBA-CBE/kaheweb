"use client";

import data from "@/JSON/medp.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import StickyBreadcrumb from "@/components/00-Kahe/common-components/StickyNavBan";
import ImageLink from "@/components/00-Kahe/Components/ImageLink";
import AddContentCard from "@/components/00-Kahe/Components/AddContentCard";

const MedpPage = () => {
  const breadcrumbItems = [{ label: "MEDP" }];

  return (
    <>
      <InnerBanner data={data?.bannerCon} />

      <section className="bg-white breadcrumb sticky-top">
        <StickyBreadcrumb items={breadcrumbItems} quickLink={false} />
      </section>

      <main className="section-bg1">
        <section className="section-wid pt--20">
          <ImageLink data={data?.overview} />
        </section>

        <section className="section-wid pb--60">
          <AddContentCard data={data?.contactPerson} />
        </section>
      </main>
    </>
  );
};

export default MedpPage;
