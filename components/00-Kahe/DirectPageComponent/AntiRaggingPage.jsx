import InnerBanner from "../common-components/InnerBanner";
import Breadcrumb from "../common-components/BreadCrumb";
import styles from "./AntiRaggingPage.module.css";

const AntiRaggingPage = () => {
  const breadcrumbItems = [{ label: "KAHE Anti-ragging" }];

  return (
    <>
      <InnerBanner
        data={{
          bannerImg: "/images/Kahe/IQAC/overview-banner.webp",
          title: "KAHE Anti-ragging",
          bannerCon: "National Ragging Prevention Programme",
        }}
      />
      <Breadcrumb items={breadcrumbItems} />

      <main className={`section-wid ${styles.antiRaggingPage}`}>
        <h1 className={styles.pageTitle}>National Ragging Prevention Programme</h1>

        <div className={styles.contentGrid}>
          <div className={styles.contactColumn}>
            <section className={styles.contactCard}>
              <h2>National Anti-Ragging Helpline</h2>
              <ul>
                <li>24×7 Toll Free</li>
                <li>
                  <a href="tel:18001805522">1800-180-5522</a>
                </li>
                <li>
                  <a href="mailto:helpline@antiragging.in">
                    helpline@antiragging.in
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.antiragging.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    www.antiragging.in
                  </a>
                </li>
              </ul>
            </section>

            <section className={styles.contactCard}>
              <h2>UGC Monitoring Agency</h2>
              <ul>
                <li>Centre for Youth (C4Y)</li>
                <li>
                  <a href="mailto:antiragging@c4yindia.org">
                    antiragging@c4yindia.org
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.c4yindia.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    www.c4yindia.org
                  </a>
                </li>
              </ul>
            </section>

            <section className={styles.contactCard}>
              <h2>Contact Details of the Anti-Ragging Committee and Squad</h2>
              <ul>
                <li>
                  <a
                    href="/kahe-anti-ragging/anti-ragging-committee-arc/"
                  >
                    Anti-Ragging Committee (ARC)
                  </a>
                </li>
                <li>
                  <a
                    href="/kahe-anti-ragging/anti-ragging-squad-ars/"
                  >
                    Anti-Ragging Squad (ARS)
                  </a>
                </li>
              </ul>
            </section>
          </div>

          <aside className={styles.regulations}>
            <h2>
              Ragging is a criminal offence and the culprits will attract
              punitive action as mentioned in the UGC regulations
            </h2>
            <a
              className={styles.regulationLink}
              href="https://kahedu.edu.in/n/wp-content/uploads/2024/08/Annexure-I.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Annexure-I
            </a>
            <a
              className={styles.regulationLink}
              href="https://www.ugc.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
            >
              www.ugc.ac.in
            </a>
          </aside>
        </div>
      </main>
    </>
  );
};

export default AntiRaggingPage;
