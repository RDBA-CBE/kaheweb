import SlugContentRouteClient from "@/components/00-Kahe/DirectPageComponent/SlugContentRouteClient";
import { getDepartmentContentBySlug } from "@/JSON/ACADEMIC/departmentRegistry";

const Page = async ({ params }) => {
  const { dept } = await params;
  const content = getDepartmentContentBySlug("placements", dept);

  return (
    <SlugContentRouteClient
      kind="placements"
      initialContent={content}
      slug={dept}
    />
  );
};

export default Page;
