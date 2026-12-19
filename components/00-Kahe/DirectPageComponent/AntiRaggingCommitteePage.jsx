import InnerBanner from "../common-components/InnerBanner";
import Breadcrumb from "../common-components/BreadCrumb";
import styles from "./AntiRaggingPage.module.css";

const committeeMembers = [
  {
    number: "1.",
    committee: "HEI-ARC",
    name: "Vice-Chancellor",
    designation: "Vice-Chancellor",
    phone: "9384172220",
    email: "vc@kahedu.edu.in",
  },
  {
    number: "2.",
    committee: "HEI-ARC",
    name: "Dr. V. Ragavi, (FASCM / DEAN)",
    designation: "Dean, FASCm",
    phone: "9043591725",
    email: "fashdean@kahedu.edu.in",
  },
  {
    number: "3.",
    committee: "HEI-ARC",
    name: "Dr. A. Amudha, (FoE / DEAN)",
    designation: "Dean, FoE",
    phone: "9043591727",
    email: "dean.engineering@kahedu.edu.in",
  },
  {
    number: "4.",
    committee: "HEI-ARC",
    name: "Ar. P. Kathiravan, (FADP / DEAN)",
    designation: "Dean, FADP",
    phone: "9043591728",
    email: "dean.arch@kahedu.edu.in",
  },
  {
    number: "5.",
    committee: "HEI-ARC",
    name: "Dr. D. Kumudha, (FoP / DEAN)",
    designation: "Dean, FoP",
    phone: "9043591729",
    email: "deanfop@kahedu.edu.in",
  },
  {
    number: "6.",
    committee: "HEI-ARC",
    name: "Dr. V. Janaka Maya Devi (FPA / DEAN)",
    designation: "Dean, FPA",
    phone: "9894125751",
    email: "dean.performingarts@kahedu.edu.in",
  },
  {
    number: "7.",
    committee: "HEI-ARC",
    name: "Mr.S.R. Karthick, (Establishment Section /SO)",
    designation: "Section Officer",
    phone: "9150041693",
    email: "registrar.office@kahedu.edu.in",
  },
  {
    number: "8.",
    committee: "HEI-ARC",
    name: "Mr. Shivasankar (Rep. of Parents)",
    designation: "Parents, Rep. of",
    phone: "9746029371",
    email: "sivasankaranair@gmail.com",
  },
  {
    number: "9.",
    committee: "HEI-ARC",
    name: "Mr.Mohammed Shaariq S (25PDP017) II Pharm.D",
    designation: "Student",
    phone: "9787110912",
    email: "25pdp017@kahedu.edu.in",
  },
  {
    number: "10.",
    committee: "HEI-ARC",
    name: "Mr. Kalaivanan R (25BEEEE023) II BE EEE",
    designation: "Student",
    phone: "8807071908",
    email: "25beeee023@kahedu.edu.in",
  },
  {
    number: "11.",
    committee: "HEI-ARC",
    name: "Mr.M.Jaipradap(25CAU022) II BCA",
    designation: "Student",
    phone: "8189834597",
    email: "25cau022@kahedu.edu.in",
  },
  {
    number: "12.",
    committee: "HEI-ARC",
    name: "S Prasad – II B. A. Music",
    designation: "Student",
    phone: "8524811407",
    email: "25muu002@kahedu.edu.in",
  },
  {
    number: "13.",
    committee: "HEI-ARC",
    name: "Ms.BAVITHRA A J (25RBAR013) – II Year, B.Arch",
    designation: "Student",
    phone: "9840131519",
    email: "25rbar013@kahedu.edu.in",
  },
  {
    number: "14.",
    committee: "HEI-ARC",
    name: "Tahsildar, Madukkarai (Rep. of Civil Administration)",
    designation: "Rep. of Civil Administration",
    phone: "",
    email: "",
  },
  {
    number: "15.",
    committee: "HEI-ARC",
    name: "Sub-Inspector, Madukkarai, (Rep. of Police Administration)",
    designation: "Rep. of Police",
    phone: "6381411019",
    email: "",
  },
  {
    number: "16.",
    committee: "HEI-ARC",
    name: "Reporter, Dinamalar",
    designation: "Repoter",
    phone: "9842575185",
    email: "",
  },
  {
    number: "17.",
    committee: "HEI-ARC",
    name: "Mr. Anand, Nest, NGO",
    designation: "NGO",
    phone: "9442504154",
    email: "",
  },
];

const AntiRaggingCommitteePage = () => {
  const breadcrumbItems = [
    { label: "KAHE Anti-ragging", href: "kahe-anti-ragging" },
    { label: "Anti-Ragging Committee (ARC)" },
  ];

  return (
    <>
      <InnerBanner
        data={{
          bannerImg: "/images/Kahe/IQAC/overview-banner.webp",
          title: "Anti-Ragging Committee (ARC)",
          bannerCon: "National Ragging Prevention Programme",
        }}
      />
      <Breadcrumb items={breadcrumbItems} />

      <main className={`section-wid ${styles.antiRaggingPage}`}>
        <h1 className={styles.pageTitle}>Anti-Ragging Committee (ARC)</h1>
        <div className={styles.tableWrap}>
          <table className={styles.committeeTable}>
            <caption className={styles.tableCaption}>
              Anti-Ragging Committee members, designations, and contact details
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
              {committeeMembers.map((member) => (
                <tr key={member.number}>
                  <td>{member.number}</td>
                  <td>{member.committee}</td>
                  <td>{member.name}</td>
                  <td>{member.designation}</td>
                  <td>
                    {member.phone ? (
                      <a href={`tel:${member.phone}`}>{member.phone}</a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {member.email ? (
                      <a href={`mailto:${member.email}`}>{member.email}</a>
                    ) : (
                      "—"
                    )}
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

export default AntiRaggingCommitteePage;
