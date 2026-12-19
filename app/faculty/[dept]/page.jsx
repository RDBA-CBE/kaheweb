import FacultyRouteClient from "@/components/00-Kahe/DirectPageComponent/FacultyRouteClient";
import { getFacultyBySlug } from "@/JSON/ACADEMIC/facultyRegistry";

const Page = async ({ params }) => {
  const { dept } = await params;
  const facultyContent = getFacultyBySlug(dept);

  return (
    <FacultyRouteClient
      initialFacultyContent={facultyContent}
      deptSlug={dept}
    />
  );
};

export default Page;
