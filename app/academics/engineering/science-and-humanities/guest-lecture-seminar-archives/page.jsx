"use client";

import InnerSubBanner from "@/components/00-Kahe/common-components/InnerSubBanner";

import data from "@/JSON/ACADEMIC/Engineering/sci_&_human_archives.json";
import PublicationArchives from "@/components/00-Kahe/Components/PublicationArchives";

import { Provider } from "react-redux";
import Context from "@/context/Context";
import Store from "@/redux/store";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import Sidebar2 from "@/components/00-Kahe/common-components/Sidebar2";
import StickyBreadcrumb from "@/components/00-Kahe/common-components/StickyNavBan";
import EventsArchives from "@/components/00-Kahe/Components/EventsArchives";

const Page = () => {
  console.log("data", data);

  return (
    <>
      <Provider store={Store}>
        <Context>
          <InnerSubBanner data={data?.EventsArchives?.bannerCon} />
          <section className="bg-white breadcrumb sticky-top">
            <StickyBreadcrumb items={data?.EventsArchives?.breadcrumbItems} />
          </section>

          <EventsArchives
            eventsContent={data?.EventsArchives}
          />
          <Sidebar2 subMenu={subMenu} />
        </Context>
      </Provider>
    </>
  );
};

export default Page;
