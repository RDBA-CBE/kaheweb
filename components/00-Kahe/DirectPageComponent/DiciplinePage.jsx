"use client";
import { CustomHook } from "@/utils/customHook";
import { FirstLetterUp } from "@/utils/functions.utils";
import IconCard from "../Components/IconCard";
import ListStyle from "../Components/ListStyle";
import data from "../../../JSON/ACADEMIC/dicipline.json";
import AboutOverview from "../Components/AboutOverview";
import { Provider } from "react-redux";
import Store from "@/redux/store";
import Context from "@/context/Context";
import InnerBanner from "../common-components/InnerBanner";
import StickyBreadcrumb from "../common-components/StickyNavBan";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import Sidebar2 from "../common-components/Sidebar2";

const DiciplinePage = () => {
  const breadcrumbItems = [
    { label: "Academics", href: `academics` },

    { label: "Discipline" },
  ];
  return (
    <>
      <Provider store={Store}>
        <Context>
          <InnerBanner data={data?.bannerCon} />
          <section className="bg-white breadcrumb sticky-top">
            <StickyBreadcrumb items={breadcrumbItems} />
          </section>

          <section className="vsn-section section-wid ">
            <div className="vsn-container">
              <AboutOverview data={data?.overview} />
            </div>
            <section className="section-bg1">
              <div className="">
                <ListStyle data={data?.Behaviour} />
              </div>
            </section>
          </section>
          <Sidebar2 subMenu={subMenu} />
        </Context>
      </Provider>
    </>
  );
};

export default DiciplinePage;
