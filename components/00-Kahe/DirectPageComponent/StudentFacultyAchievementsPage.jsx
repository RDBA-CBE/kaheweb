"use client";

import { useState } from "react";
import Link from "next/link";
import InnerBanner from "../common-components/InnerBanner";
import Breadcrumb from "../common-components/BreadCrumb";
import data from "../../../JSON/achievments.json";
import styles from "./AchievementsPage.module.css";

const ArchiveList = ({ items }) => (
  <div className={styles.archiveContent}>
    {items?.map((faculty, facultyIndex) => (
      <section className={styles.archiveFaculty} key={`${faculty.faculty}-${facultyIndex}`}>
        <h3>{faculty.faculty}</h3>
        {faculty.departments?.map((department, departmentIndex) => (
          <div className={styles.archiveDepartment} key={`${department.name}-${departmentIndex}`}>
            <h4>{department.name}</h4>
            <ul className={styles.archiveList}>
              {department.items?.map((item, itemIndex) => (
                <li key={`${item.name}-${itemIndex}`}>
                  <Link href={item.url} target="_blank" rel="noopener noreferrer">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    ))}
  </div>
);

const StudentFacultyAchievementsPage = () => {
  const [activeTab, setActiveTab] = useState("faculty");
  const breadcrumbItems = [
    { label: "Achievements", href: "/achievements" },
    { label: "Student and Faculty Achievements" },
  ];

  return (
    <>
      <InnerBanner data={{
        bannerImg: "/images/Kahe/IQAC/overview-banner.webp",
        title: "Student and Faculty Achievements",
      }} />
      <Breadcrumb items={breadcrumbItems} />

      <section className={`section-wid ${styles.achievementPage}`}>
        <div className="section-title text-center">
          <h2 className="decor-ti">Student and Faculty Achievements</h2>
        </div>

        <div className={styles.archiveTabs} role="tablist" aria-label="Achievement archive">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "faculty"}
            className={`${styles.achievementTab} ${activeTab === "faculty" ? styles.achievementTabActive : ""}`}
            onClick={() => setActiveTab("faculty")}
          >
            Faculty Achievements
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "student"}
            className={`${styles.achievementTab} ${activeTab === "student" ? styles.achievementTabActive : ""}`}
            onClick={() => setActiveTab("student")}
          >
            Students Achievements
          </button>
        </div>

        <div role="tabpanel">
          {activeTab === "faculty" ? (
            <ArchiveList items={data.facultyAchievementsArchive} />
          ) : (
            <ArchiveList items={data.studentAchievementsArchive} />
          )}
        </div>
      </section>
    </>
  );
};

export default StudentFacultyAchievementsPage;
