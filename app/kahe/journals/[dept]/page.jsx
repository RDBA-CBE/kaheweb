"use client";
import Breadcrumb from "@/components/00-Kahe/common-components/BreadCrumb";
import InnerSubBanner from "@/components/00-Kahe/common-components/InnerSubBanner";
import DeptJournalsCom from "@/components/00-Kahe/DirectPageComponent/DeptJournalsCom";
import { useEffect, useState } from "react";

const Page = () => {
  const [content, setContent] = useState(null);
  const [url, setUrl] = useState(null);

  useEffect(() => {
    const data = sessionStorage.getItem("journalsData");
    const url = sessionStorage.getItem("journalsDataUrl");
    setUrl(url);

    if (data) {
      setContent(JSON.parse(data));
    }
  }, []);

  console.log("url", url);
  

  if (!content) return <div>Loading...</div>;

  console.log("Content", content);

  const bannerCon = {
    bannerImg: "/images/Kahe/breadcrumb/banner-inner1.jpg",
    title: "Journals",
  };

  return (
    <>
      <InnerSubBanner data={bannerCon} />
      <Breadcrumb items={content?.breadcrumbItems} />
      <DeptJournalsCom data={content}/>
    
    </>
  );
};

export default Page;
