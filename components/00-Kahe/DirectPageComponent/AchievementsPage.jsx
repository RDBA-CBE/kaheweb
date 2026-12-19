"use client";

import InnerBanner from "../common-components/InnerBanner";
import data from "../../../JSON/achievments.json";
import Breadcrumb from "../common-components/BreadCrumb";
import Link from "next/link";
import { useState } from "react";
import styles from "./AchievementsPage.module.css";

const AchievementsPage = () => {
  const achievements = data;
  const [activeTab, setActiveTab] = useState("students");

  const breadcrumbItems= [
       
        {
          label: "Achievements"
        }
      ]

  return (
    <>
      <InnerBanner data={achievements?.bannerCon} />

       <Breadcrumb items={breadcrumbItems} />

      <section className={`section-wid ${styles.achievementPage}`}>
        <div className="section-title text-center">
          <h2 className="decor-ti">Student &amp; Faculty Achievements</h2>
          <p>Celebrating excellence, recognition and milestones across KAHE.</p>
        </div>

        <div className={styles.achievementTabs} role="tablist" aria-label="Achievements">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "students"}
            className={`${styles.achievementTab} ${activeTab === "students" ? styles.achievementTabActive : ""}`}
            onClick={() => setActiveTab("students")}
          >
            Students Achievements
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "faculty"}
            className={`${styles.achievementTab} ${activeTab === "faculty" ? styles.achievementTabActive : ""}`}
            onClick={() => setActiveTab("faculty")}
          >
            Faculty Achievements
          </button>
        </div>

        <div className={styles.achievementTabContent} role="tabpanel">
          {activeTab === "students" ? (
            <section className={styles.achievementSection}>
              <div className={styles.achievementGrid}>
                {achievements?.stuAchievemnets?.map((item, index) => (
                  <article className={styles.achievementCard} key={`${item.title}-${index}`}>
                    <div className={styles.achievementCardImage}>
                      <img src={item.src} alt={item.title} loading="lazy" />
                    </div>
                    <div className={styles.achievementCardBody}>
                      <h4>{item.title}</h4>
                      {item.url && (
                        <Link href={item.url} target="_blank" rel="noopener noreferrer">
                          Know More <i className="feather-arrow-right"></i>
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : (
            <section className={styles.achievementSection}>
              <div className={`${styles.achievementGrid} ${styles.achievementGridFaculty}`}>
                {achievements?.facAchievemnets?.map((item, index) => (
                  <article className={styles.achievementCard} key={`${item.title}-${index}`}>
                    <div className={styles.achievementCardImage}>
                      <img src={item.src} alt={item.title} loading="lazy" />
                    </div>
                    <div className={styles.achievementCardBody}>
                      <h4>{item.title}</h4>
                      {item.url && (
                        <Link href={item.url} target="_blank" rel="noopener noreferrer">
                          Know More <i className="feather-arrow-right"></i>
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>

        {achievements?.moreAchievementsUrl && (
          <div className={styles.achievementMore}>
            <Link
              href={achievements.moreAchievementsUrl}
              className="kahe-btn-primary rbt-btn hover-icon-reverse"
            >
              <span className="icon-reverse-wrapper">
                <span className="btn-text">More Achievements</span>
                <span className="btn-icon"><i className="feather-arrow-right"></i></span>
              </span>
            </Link>
          </div>
        )}
      </section>
    </>
  );
};

export default AchievementsPage;
