"use client";
import {
  FirstLetterUp,
  getLinkTarget,
  navigateBackWithFallback,
} from "@/utils/functions.utils";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import IconCard from "../Components/IconCard";
import TableCom from "../Components/TableCom";

const facultyIcons = {
  Qualification: "feather-book-open",
  "Teaching Experience": "feather-briefcase",
  "Research Experience": "feather-search",
  Specialization: "feather-target",
  Publication: "feather-file-text",
  "Ph.D. Produced": "feather-users",
  Email: "feather-mail",
};

const hasFacultyValue = (value) => {
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.some(hasFacultyValue);
  if (typeof value !== "string") return true;

  const normalizedValue = value.trim();
  return (
    normalizedValue !== "" && normalizedValue.toLowerCase() !== "not provided"
  );
};

const hasFacultyDetail = (item) =>
  item &&
  hasFacultyValue(item.label) &&
  hasFacultyValue(item.value);

const getFacultyInitials = (name) => {
  if (!hasFacultyValue(name)) return "FA";

  const nameParts = name
    .trim()
    .split(/\s+/)
    .filter((part) => !/^(dr|mr|mrs|ms|ar|prof)\.?$/i.test(part));

  if (nameParts.length === 0) return "FA";

  if (nameParts.length > 1) {
    return `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();
  }

  return nameParts[0].slice(0, 2).toUpperCase();
};

const FacultyPhoto = ({ faculty }) => {
  const src = hasFacultyValue(faculty.src) ? faculty.src : null;
  const useInitials = !src || src.includes("/images/team/team-11.png");

  return (
    <div className="thumbnail faculty-profile-photo">
      {useInitials ? (
        <div
          className="faculty-profile-avatar"
          role="img"
          aria-label={faculty.name}
        >
          {getFacultyInitials(faculty.name)}
        </div>
      ) : (
        <Image
          src={src}
          width={415}
          height={555}
          sizes="(min-width: 1200px) 25vw, (min-width: 992px) 33vw, (min-width: 768px) 50vw, 100vw"
          alt={faculty.name}
        />
      )}
    </div>
  );
};

const FacultyPage = ({ facultyContent }) => {
  const router = useRouter();
  const isCommerce = facultyContent?.slug === "department-of-commerce";

  const goBack = () => {
    navigateBackWithFallback(router, facultyContent?.breadcrumbItems);
  };

  return (
    <>
      <div
        className={`section-wid row row--15 mt_dec--30 align-items-stretch events-pg faculty-directory-v2${isCommerce ? " commerce-faculty" : ""}`}
        style={{ padding: "80px 0" }}
      >
        <div className="section-title d-flex justify-content-between flex-wrap w-100">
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
        {facultyContent?.faculty_1?.length > 0 && (
          <div className="col-12">
            <p className="main-sub-ti fw-semibold my-2 pt-5">Tamil</p>
          </div>
        )}
        {facultyContent?.faculty?.map((data, index) => (
          <div
            className="col-xl-3 col-lg-4 col-md-6 col-12 mt--30 d-flex"
            key={index}
          >
            <div className="rbt-team team-style-default style-three rbt-hover h-100 w-100 faculty-profile-card">
              <div className="inner p-0 h-100 d-flex flex-column">
                <FacultyPhoto faculty={data} />

                <div className="content p-3 py-5 ">
                  {hasFacultyValue(data.name) && (
                    <p className="main-sub-ti faculty-name fw-semibold mb-2">{data.name}</p>
                  )}

                  {hasFacultyValue(data.designation) && (
                    <p className="faculty-designation">{data.designation}</p>
                  )}

                  {!data.keyvalueCon?.some(hasFacultyDetail) &&
                    hasFacultyValue(data.qualification) && (
                      <span className="team-form">
                        <img
                          src={
                            data?.iconSrc ||
                            "/images/Kahe/Innerpages/education.png"
                          }
                          alt="icon"
                          width={30}
                          height={30}
                        />
                        <span className="location ms-2">
                          {data.qualification}
                        </span>
                      </span>
                    )}

                  {!data.keyvalueCon?.some(hasFacultyDetail) &&
                    hasFacultyValue(data.email) && (
                      <span className="team-form ">
                        <i className="feather-mail me-3"></i>
                        <span
                          className="location"
                          style={{ wordBreak: "break-word" }}
                        >
                          {data.email}
                        </span>
                      </span>
                    )}

                  {hasFacultyValue(data.profile) && (
                      <div className="read-more-btn mt-auto">
                        <Link href={data?.profile} target={getLinkTarget(data?.profile, data?.target)}>
                          <span className="rbt-btn-link">
                            {data?.profileText || "View Profile"}{" "}
                            <i className="feather-arrow-up-right"></i>
                          </span>
                        </Link>
                      </div>
                    )}

                  {data.keyvalueCon?.some(hasFacultyDetail) && (
                    <div className="kv-card">
                      <ul className="kv-list">
                        {data.keyvalueCon
                          .filter(hasFacultyDetail)
                          .map((item, index) => (
                            <li key={index} className="kv-row">
                              <span className="kv-label">
                                {isCommerce && (
                                  <i
                                    className={
                                      facultyIcons[item.label] ||
                                      "feather-info"
                                    }
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{item.label}:</span>
                              </span>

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

        {facultyContent?.faculty_1?.length > 0 && (
          <div className="col-12">
            <p className="main-sub-ti fw-semibold my-2 pt-5">English</p>
          </div>
        )}
        {facultyContent?.faculty_1?.map((data, index) => (
          <div
            className="col-xl-3 col-lg-4 col-md-6 col-12 mt--30 d-flex"
            key={index}
          >
            <div className="rbt-team team-style-default style-three rbt-hover h-100 w-100 faculty-profile-card">
              <div className="inner p-0 h-100 d-flex flex-column">
                <FacultyPhoto faculty={data} />

                <div className="content p-3 py-5 ">
                  {hasFacultyValue(data.name) && (
                    <p className="main-sub-ti faculty-name fw-semibold mb-2">{data.name}</p>
                  )}

                  {hasFacultyValue(data.designation) && (
                    <p className="faculty-designation">{data.designation}</p>
                  )}

                  {!data.keyvalueCon?.some(hasFacultyDetail) &&
                    hasFacultyValue(data.qualification) && (
                      <span className="team-form">
                        <img
                          src={
                            data?.iconSrc ||
                            "/images/Kahe/Innerpages/education.png"
                          }
                          alt="icon"
                          width={30}
                          height={30}
                        />
                        <span className="location ms-2">
                          {data.qualification}
                        </span>
                      </span>
                    )}

                  {!data.keyvalueCon?.some(hasFacultyDetail) &&
                    hasFacultyValue(data.email) && (
                      <span className="team-form ">
                        <i className="feather-mail me-3"></i>
                        <span
                          className="location"
                          style={{ wordBreak: "break-word" }}
                        >
                          {data.email}
                        </span>
                      </span>
                    )}

                  {hasFacultyValue(data.profile) && (
                      <div className="read-more-btn mt-auto">
                        <Link href={data?.profile} target={getLinkTarget(data?.profile, data?.target)}>
                          <span className="rbt-btn-link">
                            {data?.profileText || "View Profile"}{" "}
                            <i className="feather-arrow-up-right"></i>
                          </span>
                        </Link>
                      </div>
                    )}

                  {data.keyvalueCon?.some(hasFacultyDetail) && (
                    <div className="kv-card">
                      <ul className="kv-list">
                        {data.keyvalueCon
                          .filter(hasFacultyDetail)
                          .map((item, index) => (
                            <li key={index} className="kv-row">
                              <span className="kv-label">
                                {isCommerce && (
                                  <i
                                    className={
                                      facultyIcons[item.label] ||
                                      "feather-info"
                                    }
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{item.label}:</span>
                              </span>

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

        {facultyContent?.multifaculty &&
          facultyContent?.multifaculty?.map((data, index) => (
            <div className="row mt-5" key={index}>
              <h2 className="w-decor-ti w-100">{data.title}</h2>
              {data?.faculty?.map((item, index) => (
                <div
                  className="col-xl-3 col-lg-4 col-md-6 col-12 mt--30 d-flex"
                  key={index}
                >
                  <div className="rbt-team team-style-default style-three rbt-hover h-100 w-100 faculty-profile-card">
                    <div className="inner p-0 h-100 d-flex flex-column">
                      <FacultyPhoto faculty={item} />

                      <div className="content p-3 py-5 ">
                        {hasFacultyValue(item.name) && (
                          <p className="main-sub-ti faculty-name fw-semibold mb-2">
                            {item.name}
                          </p>
                        )}

                        {hasFacultyValue(item.designation) && (
                          <p className="faculty-designation">{item.designation}</p>
                        )}

                        {!item.keyvalueCon?.some(hasFacultyDetail) && hasFacultyValue(item.qualification) && (
                          <span className="team-form">
                            <img
                              src={
                                item?.iconSrc ||
                                "/images/Kahe/Innerpages/education.png"
                              }
                              alt="icon"
                              width={30}
                              height={30}
                            />
                            <span className="location ms-2">
                              {item.qualification}
                            </span>
                          </span>
                        )}

                        {!item.keyvalueCon?.some(hasFacultyDetail) && hasFacultyValue(item.email) && (
                          <span className="team-form ">
                            <i className="feather-mail me-3"></i>
                            <span
                              className="location"
                              style={{ wordBreak: "break-word" }}
                            >
                              {item.email}
                            </span>
                          </span>
                        )}

                        {item.keyvalueCon?.some(hasFacultyDetail) && (
                          <div className="kv-card">
                            <ul className="kv-list">
                              {item.keyvalueCon.filter(hasFacultyDetail).map((detail, i) => (
                                <li className="kv-row" key={i}>
                                  <span className="kv-label">{detail.label}:</span>
                                  {detail.type === "email" ? (
                                    <a className="kv-value kv-link" href={`mailto:${detail.value}`}>{detail.value}</a>
                                  ) : <span className="kv-value">{detail.value}</span>}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {hasFacultyValue(item.profile) &&
                          hasFacultyValue(item.profileText) && (
                          <div className="read-more-btn mt-auto">
                            <Link href={item?.profile} target={getLinkTarget(item?.profile, item?.target)}>
                              <span className="rbt-btn-link">
                                {item?.profileText || "View Profile"}{" "}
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
      <style jsx global>{`
        .faculty-directory-v2 .faculty-profile-card.rbt-team {
          width:100%; height:100%; padding:0 !important;
          background:#fff !important; color:#25362e !important;
          border:1px solid #e0e6e2 !important; border-radius:0 !important;
          overflow:hidden; box-shadow:none; transition:box-shadow .2s ease;
        }
        .faculty-directory-v2 .faculty-profile-card:hover {box-shadow:0 8px 24px #173a531a;}
        .faculty-directory-v2 .faculty-profile-card .inner {width:100%; padding:0 !important; background:#fff !important; overflow:hidden;}
        .faculty-directory-v2 .faculty-profile-card .faculty-profile-photo {
          position:relative !important; inset:auto !important; margin:0 !important;
          display:block !important; width:100% !important; height:clamp(190px, 19vw, 270px) !important;
          min-width:0 !important; min-height:0 !important; max-width:none !important; max-height:none !important;
          padding:0 !important; border:0 !important; border-radius:0 !important;
          overflow:hidden; background:#f0f3f1 !important; box-shadow:none !important; flex-shrink:0;
        }
        .faculty-directory-v2 .faculty-profile-card .faculty-profile-photo img {
          display:block; width:100% !important; height:100% !important;
          max-width:none !important; max-height:none !important; border-radius:0 !important;
          object-fit:contain !important; object-position:center top !important;
          filter:grayscale(100%); transition:filter .25s ease;
        }
        .faculty-directory-v2 .faculty-profile-card:hover .faculty-profile-photo img {filter:grayscale(0%);}
        .faculty-directory-v2 .faculty-profile-avatar {display:grid; width:100%; height:100%; place-items:center; background:#e4eee8; color:#116338; font-size:48px; font-weight:700;}
        .faculty-directory-v2 .faculty-profile-card .content {
          display:flex !important; flex-direction:column; flex:1; min-width:0;
          position:static !important; transform:none !important; opacity:1 !important; visibility:visible !important;
          padding:18px !important; text-align:left !important; background:#fff !important; color:#26372e !important;
        }
        .faculty-directory-v2 .faculty-profile-card .content .main-sub-ti {
          color:#17392b !important; font-size:18px !important; font-weight:700; line-height:1.35;
          text-align:left !important; overflow-wrap:anywhere; text-transform:none; margin:0 0 6px !important;
        }
        .faculty-directory-v2 .faculty-profile-card .content > p:not(.main-sub-ti) {
          color:#116338 !important; font-size:14px; font-weight:600; line-height:1.45; text-align:left !important; margin:0 0 10px;
        }
        .faculty-directory-v2 .faculty-profile-card .team-form {display:flex; align-items:flex-start; gap:8px; margin:8px 0; color:#34443b !important; font-style:normal;}
        .faculty-directory-v2 .faculty-profile-card .team-form img {flex:0 0 auto;}
        .faculty-directory-v2 .faculty-profile-card .location {min-width:0; overflow-wrap:anywhere; color:#34443b !important;}
        .faculty-directory-v2 .faculty-profile-card .kv-card {min-width:0; margin:4px 0 12px; background:transparent !important;}
        .faculty-directory-v2 .faculty-profile-card .kv-list {display:block; margin:0; padding:0; list-style:none;}
        .faculty-directory-v2 .faculty-profile-card .kv-row {display:block; padding:8px 0; margin:0; border-bottom:1px solid #e6ebe8; font-size:14px; line-height:1.55; text-align:left !important; color:#34443b !important;}
        .faculty-directory-v2 .faculty-profile-card .kv-row:last-child {border-bottom:0;}
        .faculty-directory-v2 .faculty-profile-card .kv-label, .faculty-directory-v2 .faculty-profile-card .kv-label span {display:inline; color:#203c2e !important; font-weight:600; margin-right:4px;}
        .faculty-directory-v2 .faculty-profile-card .kv-label i {margin-right:6px;}
        .faculty-directory-v2 .faculty-profile-card .kv-value {display:inline; color:#34443b !important; overflow-wrap:anywhere;}
        .faculty-directory-v2 .faculty-profile-card .kv-link {color:#116338 !important; text-decoration:underline;}
        .faculty-directory-v2 .faculty-profile-card .read-more-btn {order:10; display:flex; justify-content:flex-start; margin-top:auto !important; padding-top:14px;}
        .faculty-directory-v2 .faculty-profile-card .read-more-btn a, .faculty-directory-v2 .faculty-profile-card .rbt-btn-link {color:#116338 !important; font-size:14px; font-weight:600;}
        .faculty-directory-v2 .faculty-profile-card a:focus-visible {outline:2px solid #116338; outline-offset:3px;}
        @media(max-width:767px) {.faculty-directory-v2 .faculty-profile-card .faculty-profile-photo {height:260px !important;}}
        @media(prefers-reduced-motion:reduce) {.faculty-directory-v2 .faculty-profile-card, .faculty-directory-v2 .faculty-profile-card img {transition:none !important;}}

        /* Compact, centered faculty heading on every screen. */
        .faculty-directory-v2 .faculty-profile-card .content > .faculty-name,
        .faculty-directory-v2 .faculty-profile-card .content > .faculty-designation {
          display:block !important;
          width:100%;
          height:auto !important;
          min-height:0 !important;
          padding:0 !important;
          text-align:center !important;
          overflow-wrap:anywhere;
        }
        .faculty-directory-v2 .faculty-profile-card .content > .faculty-name {
          font-size:clamp(16px, 1.2vw, 18px) !important;
          line-height:1.35 !important;
          margin:0 0 4px !important;
        }
        .faculty-directory-v2 .faculty-profile-card .content > .faculty-designation {
          font-size:14px !important;
          line-height:1.4 !important;
          margin:0 0 14px !important;
        }
        .faculty-directory-v2 .faculty-profile-card .content > .kv-card {
          margin-top:0 !important;
          padding:0 !important;
        }
        @media(max-width:991px) {
          .faculty-directory-v2 .faculty-profile-card .content {padding:16px !important;}
          .faculty-directory-v2 .faculty-profile-card .faculty-profile-photo {height:clamp(220px, 32vw, 270px) !important;}
        }
        @media(max-width:575px) {
          .faculty-directory-v2 .faculty-profile-card .content {padding:16px !important;}
          .faculty-directory-v2 .faculty-profile-card .faculty-profile-photo {height:clamp(220px, 75vw, 300px) !important;}
          .faculty-directory-v2 .faculty-profile-card .kv-row {font-size:14px; line-height:1.55;}
          .faculty-directory-v2 .faculty-profile-card .kv-value,
          .faculty-directory-v2 .faculty-profile-card .kv-link {white-space:normal !important; overflow-wrap:anywhere; word-break:normal;}
        }
        .faculty-directory-v2 .faculty-profile-card .content .main-sub-ti {
    text-align: center !important;
    margin: 0 0 4px !important;
    padding: 0 !important;
    min-height: 0 !important;
    height: auto !important;
}

.faculty-directory-v2 .faculty-profile-card .content > p:not(.main-sub-ti) {
    display: block !important;
    text-align: center !important;
    width: 100% !important;
    margin: 0 0 12px !important;
    padding: 0 !important;
    min-height: 0 !important;
    height: auto !important;
}

@media (max-width: 767px) {
    .faculty-directory-v2 .faculty-profile-card .content .main-sub-ti {
        font-size: 17px !important;
    }

    .faculty-directory-v2 .faculty-profile-card .content > p:not(.main-sub-ti) {
        font-size: 14px !important;
    }
}  
      `}
      
      
      </style>
    </>
  );
};

export default FacultyPage;
