"use client";
import { CustomHook } from "@/utils/customHook";
import { FirstLetterUp } from "@/utils/functions.utils";
import IconCard from "../Components/IconCard";
import { Provider } from "react-redux";
import Context from "@/context/Context";
import Store from "@/redux/store";
import StickyBreadcrumb from "../common-components/StickyNavBan";
import InnerBanner from "../common-components/InnerBanner";
import Sidebar2 from "../common-components/Sidebar2";
import { academics } from "../../../JSON/ACADEMIC/academics.js";
import { subMenu } from "@/JSON/ACADEMIC/Overview";

const AcademicsPage = () => {
  const breadcrumbItems = [
    {
      label: "Academics",
    },
  ];

  return (
    <>
      <Provider store={Store}>
        <Context>
          <InnerBanner data={academics.bannerCon} />

          <section className="bg-white breadcrumb sticky-top">
            <StickyBreadcrumb items={breadcrumbItems} />
          </section>

          <section className="vsn-section section-wid ">
            <div className="vsn-container">
              <div className="vsn-right">
                <img
                  src={academics?.vision.src}
                  alt={academics?.vision.alt}
                  className="vsn-image"
                />
              </div>

              <div className="vsn-left">
                <h2
                  className="decor-ti"
                  dangerouslySetInnerHTML={{
                    __html: FirstLetterUp(academics?.vision?.title),
                  }}
                ></h2>
                <p
                  className="vsn-desc"
                  dangerouslySetInnerHTML={{
                    __html: academics?.vision.description,
                  }}
                ></p>
              </div>
            </div>
          </section>
          <section className="section-wid mb--50">
            <IconCard data={academics?.merits} />
          </section>
          <Sidebar2 subMenu={subMenu} />
        </Context>
      </Provider>
    </>
  );
};

export default AcademicsPage;
