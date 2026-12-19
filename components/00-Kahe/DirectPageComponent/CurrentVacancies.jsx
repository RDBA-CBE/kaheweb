"use client";

import InnerBanner from "../common-components/InnerBanner";
import data from "../../../JSON/CurrentVacancies.json";
import Breadcrumb from "../common-components/BreadCrumb";
import Link from "next/link";
import styles from "./CurrentVacancies.module.css";

const CurrentVacancies = () => {
  const breadcrumbItems = [{ label: "Current Vacancies" }];

  return (
    <>
      <InnerBanner data={data?.bannerCon} />
      <Breadcrumb items={breadcrumbItems} />

      <section className={`section-wid ${styles.vacanciesPage}`}>
        <div className="section-title">
          <h2 className="decor-ti">Current Vacancies</h2>
        </div>
        <p className={styles.intro}>
          At Karpagam Academy of Higher Education, we believe that great
          institutions are built by exceptional people. With a strong
          foundation in academic excellence, research, and innovation, KAHE
          offers a dynamic and progressive environment for professionals who
          aspire to shape the future of education.
        </p>

        <Link
          className={styles.adLink}
          href="https://kahedu.edu.in/n/wp-content/uploads/2026/06/KAHE-WANTED-2026.pdf"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the KAHE Wanted 2026 vacancy advertisement PDF"
        >
          <img
            src="https://kahedu.edu.in/n/wp-content/uploads/2026/06/KAHE-WANTED-AD-16-CM-W-X-10-CM-H-1_page-0001.jpg"
            alt="KAHE Wanted 2026 recruitment advertisement. Select to open the full advertisement PDF."
          />
          <span>View vacancy advertisement (PDF)</span>
        </Link>

        <div className={styles.applyInfo}>
          <h3>Interested candidates may apply with a detailed CV to</h3>
          <a href="mailto:careers@karpagam.com">careers@karpagam.com</a>
        </div>
      </section>
    </>
  );
};

export default CurrentVacancies;
