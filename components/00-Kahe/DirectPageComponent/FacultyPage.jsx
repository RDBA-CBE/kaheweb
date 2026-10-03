"use client";
import { FirstLetterUp } from "@/utils/functions.utils";
import Image from "next/image";
import Link from "next/link";
import IconCard from "../Components/IconCard";
import TableCom from "../Components/TableCom";

const FacultyPage = ({ facultyContent }) => {
  const goBack = () => {
    window.history.back();
  };

  return (
    <>
      <div
        className="section-wid row row--15 mt_dec--30 align-items-stretch events-pg"
        style={{ padding: "80px 0" }}
      >
        <div className="section-title d-flex justify-content-between flex-wrap">
          <h2
            className="decor-ti "
            dangerouslySetInnerHTML={{
              __html: FirstLetterUp(facultyContent.tab),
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
        {facultyContent?.faculty_1 && (
          <p className="main-sub-ti fw-semibold my-2 pt-5">Tamil</p>
        )}
        {facultyContent?.faculty?.map((data, index) => (
          <div
            className="col-xl-3 col-lg-4  col-sm-6 col-12 mt--30 d-flex"
            key={index}
          >
            <div className="rbt-team team-style-default style-three rbt-hover h-100 w-100">
              <div className="inner p-0 h-100 d-flex flex-column">
                <div className="thumbnail">
                  <Image
                    src={data.src || "/images/team/team-11.png"}
                    width={415}
                    height={555}
                    priority
                    alt={data.name}
                  />
                </div>

                <div className="content p-3 py-5 text-start">
                  <p className="main-sub-ti fw-semibold mb-2">{data.name}</p>

                  {data.designation && <p>{data.designation}</p>}

                  {data.qualification &&
                    (Array.isArray(data.qualification) ? (
                      data.qualification.map((item, index) => (
                        <span key={index} className="team-form ">
                          <img
                            src={data?.iconSrc || "/images/Kahe/Innerpages/education.png"}
                            alt="icon"
                            width={30}
                            height={30}
                          />
                          <span className="location ms-2">{item}</span>
                        </span>
                      ))
                    ) : (
                      <span className="team-form">
                        <img
                          src={data?.iconSrc || "/images/Kahe/Innerpages/education.png"}
                          alt="icon"
                          width={30}
                          height={30}
                        />
                        <span className="location ms-2">{data.qualification}</span>
                      </span>
                    ))}

                  {data.specialization &&
                    data.specialization.map((item, index) => (
                      <span className="team-form" key={index}>
                        <i className="feather-star me-3"></i>
                        <span className="location" style={{ wordBreak: "break-word" }}>
                          {item}
                        </span>
                      </span>
                    ))}

                  {data.email &&
                    (Array.isArray(data.email) ? (
                      data.email.map((item, index) => (
                        <span className="team-form " key={index}>
                          <i className="feather-mail me-3"></i>
                          <span className="location" style={{ wordBreak: "break-word" }}>
                            {item}
                          </span>
                        </span>
                      ))
                    ) : (
                      <span className="team-form ">
                        <i className="feather-mail me-3"></i>
                        <span className="location" style={{ wordBreak: "break-word" }}>
                          {data.email}
                        </span>
                      </span>
                    ))}

                  {data.profile && (
                    <div className="read-more-btn mt-auto">
                      <Link href={data?.profile} target={data?.target}>
                        <span className="rbt-btn-link">
                          {data?.profileText}{" "}
                          <i className="feather-arrow-up-right"></i>
                        </span>
                      </Link>
                    </div>
                  )}

                  {data.keyvalueCon && (
                    <div className="kv-card">
                      <ul className="kv-list">
                        {data?.keyvalueCon?.map((item, index) => (
                          <li key={index} className="kv-row">
                            <span className="kv-label">{item.label}:</span>

                            {item.type === "email" ? (
                              <a
                                href={`mailto:${item.value}`}
                                className="kv-value kv-link"
                              >
                                {item.value}
                              </a>
                            ) : (
                              <span className="kv-value">{item.value}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {facultyContent?.faculty_1 && (
          <p className="main-sub-ti fw-semibold my-2 pt-5">English</p>
        )}
        {facultyContent?.faculty_1?.map((data, index) => (
          <div
            className="col-xl-3 col-lg-4  col-sm-6 col-12 mt--30 d-flex"
            key={index}
          >
            <div className="rbt-team team-style-default style-three rbt-hover h-100 w-100">
              <div className="inner p-0 h-100 d-flex flex-column">
                <div className="thumbnail">
                  <Image
                    src={data.src || "/images/team/team-11.png"}
                    width={415}
                    height={555}
                    priority
                    alt={data.name}
                  />
                </div>

                <div className="content p-3 py-5 ">
                  <p className="main-sub-ti fw-semibold mb-2">{data.name}</p>

                  {data.designation && <p>{data.designation}</p>}

                  {data.qualification &&
                    (Array.isArray(data.qualification) ? (
                      data.qualification.map((item, index) => (
                        <span key={index} className="team-form ">
                          <img
                            src={data?.iconSrc || "/images/Kahe/Innerpages/education.png"}
                            alt="icon"
                            width={30}
                            height={30}
                          />
                          <span className="location ms-2">{item}</span>
                        </span>
                      ))
                    ) : (
                      <span className="team-form">
                        <img
                          src={data?.iconSrc || "/images/Kahe/Innerpages/education.png"}
                          alt="icon"
                          width={30}
                          height={30}
                        />
                        <span className="location ms-2">{data.qualification}</span>
                      </span>
                    ))}

                  {data.specialization &&
                    data.specialization.map((item, index) => (
                      <span className="team-form " key={index}>
                        <i className="feather-star me-3"></i>
                        <span className="location" style={{ wordBreak: "break-word" }}>
                          {item}
                        </span>
                      </span>
                    ))}

                  {data.email &&
                    (Array.isArray(data.email) ? (
                      data.email.map((item, index) => (
                        <span className="team-form " key={index}>
                          <i className="feather-mail me-3"></i>
                          <span className="location" style={{ wordBreak: "break-word" }}>
                            {item}
                          </span>
                        </span>
                      ))
                    ) : (
                      <span className="team-form ">
                        <i className="feather-mail me-3"></i>
                        <span className="location" style={{ wordBreak: "break-word" }}>
                          {data.email}
                        </span>
                      </span>
                    ))}

                  {data.profile && (
                    <div className="read-more-btn mt-auto">
                      <Link href={data?.profile} target={data?.target}>
                        <span className="rbt-btn-link">
                          {data?.profileText}{" "}
                          <i className="feather-arrow-up-right"></i>
                        </span>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {facultyContent?.multifaculty &&
          facultyContent?.multifaculty?.map((data, index) => (
            <div className="row mt-5" key={index}>
              <h2 className="w-decor-ti w-100">{data.title}</h2>
              {data?.faculty?.map((item, index) => (
                <div
                  className="col-xl-3 col-lg-4  col-sm-6 col-12 mt--30 d-flex"
                  key={index}
                >
                  <div className="rbt-team team-style-default style-three rbt-hover h-100 w-100">
                    <div className="inner p-0 h-100 d-flex flex-column">
                      <div className="thumbnail">
                        <Image
                          src={item.src || "/images/team/team-11.png"}
                          width={415}
                          height={555}
                          priority
                          alt={item.name}
                        />
                      </div>

                      <div className="content p-3 py-5 ">
                        <p className="main-sub-ti fw-semibold mb-2">
                          {item.name}
                        </p>

                        {item.designation && <p>{item.designation}</p>}

                        {item.qualification &&
                          (Array.isArray(item.qualification) ? (
                            item.qualification.map((i, index) => (
                              <span key={index} className="team-form ">
                                <img
                                  src={item?.iconSrc || "/images/Kahe/Innerpages/education.png"}
                                  alt="icon"
                                  width={30}
                                  height={30}
                                />
                                <span className="location ms-2">{i}</span>
                              </span>
                            ))
                          ) : (
                            <span className="team-form">
                              <img
                                src={item?.iconSrc || "/images/Kahe/Innerpages/education.png"}
                                alt="icon"
                                width={30}
                                height={30}
                              />
                              <span className="location ms-2">{item.qualification}</span>
                            </span>
                          ))}

                        {item.email &&
                          (Array.isArray(item.email) ? (
                            item.email.map((i, index) => (
                              <span className="team-form " key={index}>
                                <i className="feather-mail me-3"></i>
                                <span className="location" style={{ wordBreak: "break-word" }}>
                                  {i}
                                </span>
                              </span>
                            ))
                          ) : (
                            <span className="team-form ">
                              <i className="feather-mail me-3"></i>
                              <span className="location" style={{ wordBreak: "break-word" }}>
                                {item.email}
                              </span>
                            </span>
                          ))}

                        {item.profile && (
                          <div className="read-more-btn mt-auto">
                            <Link href={item?.profile} target={item?.target}>
                              <span className="rbt-btn-link">
                                {item?.profileText}{" "}
                                <i className="feather-arrow-up-right"></i>
                              </span>
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}

        {facultyContent?.cardContent && (
          <div className="section-bg1">
            <IconCard data={facultyContent?.cardContent} />
          </div>
        )}

        {facultyContent?.tableContent && (
          <div className="section-bg1">
            <TableCom data={facultyContent?.tableContent} />
          </div>
        )}
      </div>
    </>
  );
};

export default FacultyPage;