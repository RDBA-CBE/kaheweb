"use client";

import { Provider } from "react-redux";
import Store from "@/redux/store";
import Context from "@/context/Context";
import InnerBanner from "../common-components/InnerBanner";
import StickyBreadcrumb from "../common-components/StickyNavBan";
import Sidebar2 from "../common-components/Sidebar2";
import TabMenu from "../Components/TabMenu";
import ContentCard from "../Components/ContentCard";
import { subMenu } from "@/JSON/ACADEMIC/Overview";
import data from "@/JSON/ACADEMIC/academicRegulations.json";

const AcademicRegulationsPage = () => {
  const breadcrumbItems = [
    { label: "Academics", href: "academics" },
    { label: "Regulations", href: "academics/regulations" },
    { label: "Academic Regulations" },
  ];

  return (
    <>
      <Provider store={Store}>
        <Context>
          <InnerBanner data={data?.bannerCon} />
          <section className="bg-white breadcrumb sticky-top">
            <StickyBreadcrumb items={breadcrumbItems} />
          </section>

          <main className="section-wid d-flex">
            <div className="rbt-course-details-area w-100">
              <div className="course-details-content tab-in">
                <div className="rbt-inner-onepage-navigation sticky-top">
                  <TabMenu sections={data?.tabs} />
                </div>

                {data?.tabContent?.map((item, index) => {
                  const sectionData = item?.[item.tab];
                  if (!sectionData) return null;

                  return (
                    <section
                      key={item.tab || index}
                      id={item.tab}
                      className={`rbt-instructor intructor-wrapper ${
                        index % 2 === 0 ? "section-bg1" : ""
                      }`}
                    >
                      <ContentCard data={sectionData} />
                    </section>
                  );
                })}
              </div>
            </div>
          </main>

          <Sidebar2 subMenu={subMenu} />
        </Context>
      </Provider>
    </>
  );
};

export default AcademicRegulationsPage;
