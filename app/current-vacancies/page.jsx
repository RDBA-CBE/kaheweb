import CurrentVacancies from "@/components/00-Kahe/DirectPageComponent/CurrentVacancies";

export const metadata = {
  title: "Current Vacancies | Karpagam Academy of Higher Education",
  description:
    "Explore current career opportunities at Karpagam Academy of Higher Education and apply with your detailed CV.",
};
const page = () => {
  return (
    <>
      <CurrentVacancies />
    </>
  );
};

export default page;
