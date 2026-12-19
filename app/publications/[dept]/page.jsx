import SlugContentRouteClient from "@/components/00-Kahe/DirectPageComponent/SlugContentRouteClient";
import { getDepartmentContentBySlug } from "@/JSON/ACADEMIC/departmentRegistry";

const Page = async ({ params }) => {
  const { dept } = await params;
  const content = getDepartmentContentBySlug("publications", dept);

  return (
    <SlugContentRouteClient
      kind="publications"
      initialContent={content}
      slug={dept}
    />
  );
};

export default Page;
