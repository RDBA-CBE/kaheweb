import SlugContentRouteClient from "@/components/00-Kahe/DirectPageComponent/SlugContentRouteClient";
import { getDepartmentContentBySlug } from "@/JSON/ACADEMIC/departmentRegistry";

const Page = async ({ params }) => {
  const { gal } = await params;
  const content = getDepartmentContentBySlug("campus-gallery", gal);

  return (
    <SlugContentRouteClient
      kind="campus-gallery"
      initialContent={content}
      slug={gal}
    />
  );
};

export default Page;
