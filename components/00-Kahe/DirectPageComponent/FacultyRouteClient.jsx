"use client";

import SlugContentRouteClient from "@/components/00-Kahe/DirectPageComponent/SlugContentRouteClient";

const FacultyRouteClient = ({ initialFacultyContent = null, deptSlug = "" }) => {
  return (
    <SlugContentRouteClient
      kind="faculty"
      initialContent={initialFacultyContent}
      slug={deptSlug}
    />
  );
};

export default FacultyRouteClient;
