"use client";

import data from "@/JSON/contact.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import StickyBreadcrumb from "@/components/00-Kahe/common-components/StickyNavBan";
import AboutOverview from "@/components/00-Kahe/Components/AboutOverview";
import OtherEnquiries from "@/components/00-Kahe/DirectPageComponent/OtherEnquiries";

const GeneralContactPage = () => {
  const breadcrumbItems = [{ label: "Contact", href: "contact" }];

  return (
    <>
      <InnerBanner data={data?.bannerCon} />

      <section className="bg-white breadcrumb sticky-top">
        <StickyBreadcrumb items={breadcrumbItems} quickLink={false} />
      </section>

      <AboutOverview data={data?.contact} />

      <OtherEnquiries data={data?.otherEnquiries} />
    </>
  );
};

export default GeneralContactPage;
