"use client";

import data from "@/JSON/ideaLab.json";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import StickyBreadcrumb from "@/components/00-Kahe/common-components/StickyNavBan";
import Sidebar2 from "@/components/00-Kahe/common-components/Sidebar2";
import ImageLink from "@/components/00-Kahe/Components/ImageLink";
import ImageCard from "@/components/00-Kahe/Components/ImageCard";
import ListStyle from "@/components/00-Kahe/Components/ListStyle";
import AddContentCard from "@/components/00-Kahe/Components/AddContentCard";

const IdeaLabPage = () => {
  const breadcrumbItems = [{ label: "AICTE IDEA LAB" }];

  return (
    <>
      <InnerBanner data={data?.bannerCon} />

      <section className="bg-white breadcrumb sticky-top">
        <StickyBreadcrumb items={breadcrumbItems} />
      </section>

      <main className="section-bg1">
        <section className="section-wid pt--20">
          <ImageLink data={data?.about} />
        </section>

        <section className="section-wid py-4">
          <ImageCard visionItem={data?.vision} missionItem={data?.mission} />
        </section>

        {data?.objectives && (
          <section className="section-wid py-5">
            {data.objectives.title && (
              <h2 className="decor-ti">{data.objectives.title}</h2>
            )}
            {data.objectives.description && (
              <p className="mb-3">{data.objectives.description}</p>
            )}
            <ListStyle data={{ content: data.objectives.content }} />
          </section>
        )}

        <section className="section-wid pb--60">
          <AddContentCard data={data?.personnel} />
        </section>
      </main>

      <Sidebar2 subMenu={subMenu} />
    </>
  );
};

export default IdeaLabPage;
