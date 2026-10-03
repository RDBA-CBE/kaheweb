import { FirstLetterUp } from "@/utils/functions.utils";
import React from "react";
import TableCom from "../Components/PaginationTable";
import Testimonial from "../Components/Testimonial";
import ImageGrid from "../common-components/ImageGrid";

const DeptJournalsCom = ({ data }) => {
  const goBack = () => {
    window.history.back();
  };

  console.log("data", data);
  
  return (
    <div
      className="section-wid row row--15 mt_dec--30 align-items-stretch events-pg"
      style={{ padding: "80px 0" }}
    >
      <div className="section-title d-flex justify-content-between flex-wrap">
        <h2
          className="decor-ti "
          dangerouslySetInnerHTML={{
            __html: FirstLetterUp(data.tab),
          }}
        ></h2>

        <div className=" d-flex ">
          <div className="py-0">
            <div
              onClick={goBack}
              className="kahe-btn-primary rbt-btn hover-icon-reverse"
              style={{ cursor: "pointer" }}
            >
              <span className="icon-reverse-wrapper">
                <span className="btn-text">Go Back</span>
                <span className="btn-icon">
                  <i className="feather-arrow-right"></i>
                </span>
                <span className="btn-icon">
                  <i className="feather-arrow-right"></i>
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {data?.tableContent &&
        data?.tableContent?.map((item, index) => (
          <div key={index} className="section-bg1">
            <TableCom data={item} />
          </div>
        ))}

      {data?.cardSlider && (
        <div className="rbt-testimonial-area  rbt-section-gapBottom">
          <Testimonial isDesc={true} data={data?.cardSlider} />
        </div>
      )}

      {data?.images &&  <div className="section-bg1 pt-4">
            {data?.images && <ImageGrid data={data?.images} />}
          </div>}
    </div>
  );
};

export default DeptJournalsCom;