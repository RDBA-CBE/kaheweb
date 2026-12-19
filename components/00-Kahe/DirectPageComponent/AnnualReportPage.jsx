"use client";

import data from "@/JSON/annualReport.json";
import InnerBanner from "@/components/00-Kahe/common-components/InnerBanner";
import StickyBreadcrumb from "@/components/00-Kahe/common-components/StickyNavBan";
import Link from "next/link";
import styles from "./AnnualReportPage.module.css";

const AnnualReportPage = () => {
  const breadcrumbItems = [{ label: "Annual Report" }];

  return (
    <>
      <InnerBanner data={data?.bannerCon} />

      <section className="bg-white breadcrumb sticky-top">
        <StickyBreadcrumb items={breadcrumbItems} />
      </section>

      <main className={`section-wid ${styles.annualReportPage}`}>
        <h1 className={styles.pageTitle}>{data?.annualReport?.title}</h1>
        <div className={styles.reportList}>
          {data?.annualReport?.content?.map((report) => (
            <section className={styles.reportItem} key={report.subtitle}>
              <h2>{report.subtitle}</h2>
              {report.list?.map((document) => (
                <Link
                  className={styles.reportLink}
                  href={document.url}
                  key={document.url}
                  target={document.target || "_blank"}
                  rel="noopener noreferrer"
                >
                  {document.src && (
                    <img src={document.src} alt="" aria-hidden="true" />
                  )}
                  <span>{document.item}</span>
                  <i className="feather-arrow-up-right" aria-hidden="true"></i>
                </Link>
              ))}
            </section>
          ))}
        </div>
      </main>
    </>
  );
};

export default AnnualReportPage;
