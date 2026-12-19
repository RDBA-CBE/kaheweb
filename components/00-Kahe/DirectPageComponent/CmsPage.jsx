"use client";

import { useEffect } from "react";
import "venobox/dist/venobox.min.css";
import data from "@/JSON/cms.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import StickyBreadcrumb from "@/components/00-Kahe/common-components/StickyNavBan";
import ImageLink from "@/components/00-Kahe/Components/ImageLink";
import ImageCard from "@/components/00-Kahe/Components/ImageCard";
import AddContentCard from "@/components/00-Kahe/Components/AddContentCard";
import { GalleryGrid } from "@/components/00-Kahe/DirectPageComponent/GalleryPage";
import { getCustomImageStyle } from "@/utils/functions.utils";

const CmsPage = () => {
  const breadcrumbItems = [{ label: "Centre for Material Science" }];

  useEffect(() => {
    import("venobox/dist/venobox.min.js").then((venobox) => {
      new venobox.default({
        selector: ".child-gallery-single",
        numeration: true,
        infinigall: true,
        spinner: "rotating-plane",
      });
    });
  }, []);

  const { imgStyle: galleryImageStyle } = getCustomImageStyle(
    data?.facilitiesGallery || {}
  );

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

        <section className="section-wid py-4">
          <ImageCard visionItem={data?.vision} missionItem={data?.mission} />
        </section>

        {data?.facilitiesTitle && (
          <section className="section-wid pt-5">
            <h2 className="decor-ti mb-0">{data.facilitiesTitle}</h2>
          </section>
        )}

        <section className="section-wid">
          <ImageLink data={data?.corrosionEngineeringLab} />
        </section>

        {data?.materialsTestingTitle && (
          <section className="section-wid pt-3">
            <h3 className="main-sub-ti mb-0">{data.materialsTestingTitle}</h3>
          </section>
        )}

        <section className="section-wid">
          <ImageLink data={data?.materialsTestingLab} />
        </section>

        {data?.functionalMaterialsTitle && (
          <section className="section-wid pt-3">
            <h3 className="main-sub-ti mb-0">
              {data.functionalMaterialsTitle}
            </h3>
          </section>
        )}

        <section className="section-wid">
          <ImageLink data={data?.functionalMaterialsLab} />
        </section>

        {data?.facilitiesGallery && (
          <section className="section-wid gal-pg py-4">
            {data.facilitiesGallery.title && (
              <h2 className="decor-ti">{data.facilitiesGallery.title}</h2>
            )}
            <GalleryGrid
              images={data.facilitiesGallery.images}
              defaultImageStyle={galleryImageStyle}
            />
          </section>
        )}

        <section className="section-wid py-4">
          <AddContentCard data={data?.researchGroup} />
        </section>

        <section className="section-wid py-2">
          <AddContentCard data={data?.brochures} />
        </section>

        <section className="section-wid pb--60">
          <AddContentCard data={data?.requisition} />
        </section>
      </main>
    </>
  );
};

export default CmsPage;
