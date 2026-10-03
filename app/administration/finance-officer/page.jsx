import FinanceOfficer from "@/components/00-Kahe/AdministrationComponents.jsx/FinanceOfficer";
import President from "@/components/00-Kahe/AdministrationComponents.jsx/President";

export const metadata = {
  title: "Karpagam Academy of Higher Education - Deemed to be University",
  description: "Karpagam Academy of Higher Education (KAHE) offers a wide range of UG, PG &amp; research programs in Engineering, Arts &amp; Science, Management, Architecture, and Pharmacy.",
};

const page = async () => {
  return (
    <>
      
      <FinanceOfficer />;
    </>
  );
};

export default page;
