import InnerBanner from "../common-components/InnerBanner";
import Breadcrumb from "../common-components/BreadCrumb";
import styles from "./AntiRaggingPage.module.css";

const squadMembers = [
  {
    number: "1.",
    committee: "HEI-ARS",
    name: "Ms. A. Henna Shenofer",
    designation: "Assistant Professor",
    phone: "9629608576",
    email: "hennashenofera.ahmedhussain@kahedu.edu.in",
  },
  {
    number: "2.",
    committee: "HEI-ARS",
    name: "Dr.R.Jagan",
    designation: "Assistant Professor",
    phone: "8610186552",
    email: "jagan.ravikumar@kahedu.edu.in",
  },
  {
    number: "3.",
    committee: "HEI-ARS",
    name: "Dr. B.Narenthiran",
    designation: "Assistant Professor",
    phone: "8754076186",
    email: "narenthiran.b@kahedu.edu.in",
  },
  {
    number: "4.",
    committee: "HEI-ARS",
    name: "Ms.V.Savithiri",
    designation: "Assistant Professor",
    phone: "9942390111",
    email: "savithiri.vijayakumar@kahedu.edu.in",
  },
];

const AntiRaggingSquadPage = () => {
  const breadcrumbItems = [
    { label: "KAHE Anti-ragging", href: "kahe-anti-ragging" },
    { label: "Anti-Ragging Squad (ARS)" },
  ];

  return (
    <>
      <InnerBanner
        data={{
          bannerImg: "/images/Kahe/IQAC/overview-banner.webp",
          title: "Anti-Ragging Squad (ARS)",
          bannerCon: "National Ragging Prevention Programme",
        }}
      />
      <Breadcrumb items={breadcrumbItems} />

      <main className={`section-wid ${styles.antiRaggingPage}`}>
        <h1 className={styles.pageTitle}>Anti-Ragging Squad (ARS)</h1>
        <div className={styles.tableWrap}>
          <table className={styles.committeeTable}>
            <caption className={styles.tableCaption}>
              Anti-Ragging Squad members, designations, and contact details
            </caption>
            <thead>
              <tr>
                <th scope="col">S.No</th>
                <th scope="col">Committee</th>
                <th scope="col">Name</th>
                <th scope="col">Designation</th>
                <th scope="col">Contact Number</th>
                <th scope="col">Mail id</th>
              </tr>
            </thead>
            <tbody>
              {squadMembers.map((member) => (
                <tr key={member.number}>
                  <td>{member.number}</td>
                  <td>{member.committee}</td>
                  <td>{member.name}</td>
                  <td>{member.designation}</td>
                  <td>
                    <a href={`tel:${member.phone}`}>{member.phone}</a>
                  </td>
                  <td>
                    <a href={`mailto:${member.email}`}>{member.email}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
};

export default AntiRaggingSquadPage;
