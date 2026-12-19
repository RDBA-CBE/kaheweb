"use client";

import { useEffect, useState } from "react";
import Breadcrumb from "@/components/00-Kahe/common-components/BreadCrumb";
import InnerSubBanner from "@/components/00-Kahe/common-components/InnerSubBanner";
import NotFound from "@/components/00-Kahe/common-components/NotFound/NotFound";
import Infrastructure from "@/components/00-Kahe/Components/tabContentComponents/Infrastructure";
import CampusEventGallery from "@/components/00-Kahe/CampusComponenets/CampusEventGallery";
import DeptPlacementCom from "@/components/00-Kahe/DirectPageComponent/DeptPlacementCom";
import Eventspage from "@/components/00-Kahe/DirectPageComponent/Eventspage";
import FacultyPage from "@/components/00-Kahe/DirectPageComponent/FacultyPage";
import GalleryPage from "@/components/00-Kahe/DirectPageComponent/GalleryPage";
import PublicationPage from "@/components/00-Kahe/DirectPageComponent/PublicationPage";

const ROUTE_CONFIG = {
  faculty: {
    storageKey: "facultyData",
    bannerCon: {
      bannerImg: "/images/Kahe/breadcrumb/banner-inner1.jpg",
      title: "Faculty",
    },
  },
  publications: {
    storageKey: "publicationsData",
    bannerCon: {
      bannerImg: "/images/Kahe/general/publications-banner.webp",
      title: "Publications",
    },
  },
  events: {
    storageKey: "eventsData",
    bannerCon: {
      bannerImg: "/images/Kahe/general/events-banner.webp",
      title: "Events",
    },
  },
  gallery: {
    storageKey: "galleryData",
    bannerCon: {
      bannerImg: "/images/Kahe/general/infrastructure-gallery-banner.webp",
      title: "Gallery",
    },
  },
  labotory: {
    storageKey: "labotoryData",
    bannerCon: {
      bannerImg: "/images/Kahe/breadcrumb/banner-inner1.jpg",
      title: "Gallery",
    },
  },
  placements: {
    storageKey: "placementData",
    bannerCon: {
      bannerImg: "/images/Kahe/breadcrumb/banner-inner1.jpg",
      title: "Placements",
    },
  },
  "campus-gallery": {
    storageKey: "camGalData",
    bannerCon: {
      bannerImg: "/images/Kahe/breadcrumb/banner-inner1.jpg",
      title: "Campus Gallery",
    },
  },
};

const renderContentBody = (kind, content) => {
  switch (kind) {
    case "faculty":
      return <FacultyPage facultyContent={content} />;
    case "publications":
      return <PublicationPage publicationsContent={content} />;
    case "events":
      return <Eventspage eventsContent={content} />;
    case "gallery":
      return <GalleryPage content={content} />;
    case "labotory":
      return (
        <>
          <GalleryPage content={content} />
          {content?.section1 && (
            <div className="rbt-review-wrapper review-wrapper section-bg3">
              <Infrastructure infrastructureContent={content.section1} />
            </div>
          )}
        </>
      );
    case "placements":
      return <DeptPlacementCom data={content} />;
    case "campus-gallery":
      return <CampusEventGallery data={content} />;
    default:
      return null;
  }
};

const SlugContentRouteClient = ({
  kind,
  initialContent = null,
  slug = "",
}) => {
  const config = ROUTE_CONFIG[kind];
  const [content, setContent] = useState(initialContent);
  const [checkedStorage, setCheckedStorage] = useState(Boolean(initialContent));

  useEffect(() => {
    if (initialContent) {
      setContent(initialContent);
      setCheckedStorage(true);
      return;
    }

    if (!config?.storageKey) {
      setCheckedStorage(true);
      return;
    }

    try {
      const raw = sessionStorage.getItem(config.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          !slug ||
          parsed?.slug?.toLowerCase() === decodeURIComponent(slug).toLowerCase()
        ) {
          setContent(parsed);
        }
      }
    } catch {
      // Ignore malformed sessionStorage payloads
    } finally {
      setCheckedStorage(true);
    }
  }, [initialContent, slug, config?.storageKey]);

  if (!checkedStorage) return <div>Loading...</div>;
  if (!content || !config) return <NotFound />;

  return (
    <>
      <InnerSubBanner data={config.bannerCon} />
      <Breadcrumb items={content?.breadcrumbItems} />
      {renderContentBody(kind, content)}
    </>
  );
};

export default SlugContentRouteClient;
