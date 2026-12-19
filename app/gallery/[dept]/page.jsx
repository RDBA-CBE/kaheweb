import SlugContentRouteClient from "@/components/00-Kahe/DirectPageComponent/SlugContentRouteClient";
import { getDepartmentContentBySlug } from "@/JSON/ACADEMIC/departmentRegistry";

const Page = async ({ params, searchParams }) => {
  const { dept } = await params;
  const resolvedSearchParams = await searchParams;
  const type = resolvedSearchParams?.type || "";
  const content = getDepartmentContentBySlug("gallery", dept, type);

  return (
    <SlugContentRouteClient
      kind="gallery"
      initialContent={content}
      slug={dept}
    />
  );
};

export default Page;
