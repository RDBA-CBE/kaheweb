"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FirstLetterUp } from "@/utils/functions.utils";
import Link from "next/link";

const ArrowImageContent = ({ data, imageOrder, contentOrder, className }) => {
  return (
    <section
      className={`ArrowImageContent kahe-transfer-wrapper d-block d-lg-grid w-100 ${
        className ? className : ""
      }`}
      id="programme"
    >
      {/* LEFT SIDE CONTENT */}
      <div
        className={`kahe-transfer-left`}
        style={{ backgroundImage: `url(${data.img})` }}
      >
        <img
          src={data?.img}
          alt={data?.title}
          className="d-block d-lg-none w-100"
          style={{ height: "300px", objectFit: "cover" }}
        />
      </div>

      {/* RIGHT SIDE LISTING */}
      <div className={`kahe-transfer-right `}>
        <h2 className="kahe-transfer-yellow w-decor-ti">{data?.title}</h2>

        <div className="kahe-transfer-link-box">
          {data?.content?.title && (
            <h3 className="main-sub-ti">
              {FirstLetterUp(data?.content?.title)}
            </h3>
          )}
          <p>{data?.desc}</p>
          {data?.content && data?.content?.length > 0 && (
            <ul>
              {data?.content?.map((item, index) => (
                <li key={index}>
                  <i className="feather-arrow-right pt-1"></i>{" "}
                  <Link href={item.url} target="_blank">{item.title}</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default ArrowImageContent;
