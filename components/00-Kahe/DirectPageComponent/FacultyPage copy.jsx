"use client";
import { FirstLetterUp } from "@/utils/functions.utils";
import Image from "next/image";
import Link from "next/link";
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
          priority
          alt={faculty.name}
        />
      )}
    </div>
  );
};

const FacultyPage = ({ facultyContent }) => {
  const isCommerce = facultyContent?.slug === "department-of-commerce";
  const goBack = () => {
    window.history.back();
  };

  return (
    <>
      <div
        className={`section-wid row row--15 mt_dec--30 align-items-stretch events-pg${isCommerce ? " commerce-faculty" : ""}`}
        style={{ padding: "48px 0" }}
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
            <p className="main-sub-ti fw-semibold faculty-language-title">Tamil</p>
          </div>
        )}
        {facultyContent?.faculty?.map((data, index) => (
          <div
            className="col-xl-3 col-lg-4 col-md-6 col-sm-6 col-12 faculty-grid-item d-flex"
            key={index}
          >
            <div className="rbt-team team-style-default style-three rbt-hover h-100 w-100 faculty-profile-card">
              <div className="inner p-0 h-100 d-flex flex-column">
                <FacultyPhoto faculty={data} />

                <div className="content p-3 py-5 ">
                  {hasFacultyValue(data.name) && (
                    <p className="main-sub-ti fw-semibold mb-2">{data.name}</p>
                  )}

                  {hasFacultyValue(data.designation) && (
                    <p>{data.designation}</p>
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

                  {hasFacultyValue(data.profile) &&
                    hasFacultyValue(data.profileText) && (
                      <div className="read-more-btn mt-auto">
                        <Link href={data?.profile} target={data?.target}>
                          <span className="rbt-btn-link">
                            {data?.profileText}{" "}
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
            <p className="main-sub-ti fw-semibold faculty-language-title">English</p>
          </div>
        )}
        {facultyContent?.faculty_1?.map((data, index) => (
          <div
            className="col-xl-3 col-lg-4 col-md-6 col-sm-6 col-12 faculty-grid-item d-flex"
            key={index}
          >
            <div className="rbt-team team-style-default style-three rbt-hover h-100 w-100 faculty-profile-card">
              <div className="inner p-0 h-100 d-flex flex-column">
                <FacultyPhoto faculty={data} />

                <div className="content p-3 py-5 ">
                  {hasFacultyValue(data.name) && (
                    <p className="main-sub-ti fw-semibold mb-2">{data.name}</p>
                  )}

                  {hasFacultyValue(data.designation) && (
                    <p>{data.designation}</p>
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

                  {hasFacultyValue(data.profile) &&
                    hasFacultyValue(data.profileText) && (
                      <div className="read-more-btn mt-auto">
                        <Link href={data?.profile} target={data?.target}>
                          <span className="rbt-btn-link">
                            {data?.profileText}{" "}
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
            <div className="row faculty-multi-row" key={index}>
              <h2 className="w-decor-ti w-100">{data.title}</h2>
              {data?.faculty?.map((item, index) => (
                <div
                  className="col-xl-3 col-lg-4 col-md-6 col-sm-6 col-12 faculty-grid-item d-flex"
                  key={index}
                >
                  <div className="rbt-team team-style-default style-three rbt-hover h-100 w-100 faculty-profile-card">
                    <div className="inner p-0 h-100 d-flex flex-column">
                      <FacultyPhoto faculty={item} />

                      <div className="content p-3 py-5 ">
                        {hasFacultyValue(item.name) && (
                          <p className="main-sub-ti fw-semibold mb-2">
                            {item.name}
                          </p>
                        )}

                        {hasFacultyValue(item.designation) && (
                          <p>{item.designation}</p>
                        )}

                        {hasFacultyValue(item.qualification) && (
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

                        {hasFacultyValue(item.email) && (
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

                        {hasFacultyValue(item.profile) &&
                          hasFacultyValue(item.profileText) && (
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
      <style jsx global>{`
        .faculty-profile-card {
          position: relative;
          isolation: isolate;
          height: 100%;
          overflow: visible;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-big);
          background: var(--color-white);
          box-shadow: var(--shadow-1);
          transition:
            transform 180ms ease,
            box-shadow 180ms ease;
        }
        .faculty-profile-card::before {
          position: absolute;
          z-index: 0;
          inset: 0 0 auto;
          height: 108px;
          border-radius: inherit;
          border-bottom-right-radius: 0;
          border-bottom-left-radius: 0;
          background: linear-gradient(120deg, #153b1c, #455c4a);
          content: "";
        }
        .faculty-profile-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-2);
        }
        .faculty-profile-card .inner {
          position: relative;
          z-index: 1;
          width: 100%;
          overflow: visible;
          background: transparent !important;
          padding: 0 !important;
        }
        .faculty-profile-card .faculty-profile-photo {
          position: relative;
          z-index: 2;
          display: flex;
          top: -18px;
          width: 148px !important;
          height: 158px !important;
          min-width: 148px !important;
          min-height: 158px !important;
          max-width: 148px !important;
          max-height: 158px !important;
          align-items: center;
          justify-content: center;
          margin: 0 auto -18px;
          overflow: hidden;
          border: 4px solid var(--color-white);
          border-radius: var(--radius-10);
          background: var(--color-light);
          box-shadow: var(--shadow-primary);
        }
        .faculty-profile-card .faculty-profile-photo img {
          display: block;
          width: 100% !important;
          height: 100% !important;
          max-width: none;
          max-height: none;
          border-radius: 6px !important;
          object-fit: cover !important;
          object-position: center 20%;
        }
        .faculty-profile-avatar {
          display: grid;
          width: 100%;
          height: 100%;
          place-items: center;
          border-radius: 6px;
          background: linear-gradient(135deg, #153b1c, #455c4a);
          color: var(--color-white);
          font-size: 34px;
          font-weight: 700;
          letter-spacing: 0.04em;
        }
        .faculty-profile-card .content {
          flex: 1;
          min-width: 0;
          padding: 10px 18px 16px !important;
          text-align: center;
        }
        .faculty-profile-card .content .main-sub-ti {
          margin-bottom: 4px !important;
          color: var(--color-heading);
          font-size: 18px;
          line-height: 1.25;
          overflow-wrap: anywhere;
          text-align: center;
        }
        .faculty-profile-card .content > p:not(.main-sub-ti) {
          margin-bottom: 4px;
          color: var(--color-heading);
          font-size: 14px;
          line-height: 1.35;
          text-align: center;
        }
        .faculty-profile-card .team-form {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin: 6px 0;
          color: var(--color-heading);
          font-style: normal;
          letter-spacing: normal;
        }
        .faculty-profile-card .team-form img {
          flex: 0 0 auto;
          width: 18px;
          height: 18px;
          object-fit: contain;
        }
        .faculty-profile-card .location {
          min-width: 0;
          overflow-wrap: anywhere;
          font-size: 14px;
          line-height: 1.35;
        }
        .faculty-profile-card .kv-card {
          min-width: 0;
          margin-top: 8px;
        }
        .faculty-profile-card .kv-list {
          display: block;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .faculty-profile-card .kv-row {
          display: block;
          margin: 0;
          padding: 7px 0;
          border-bottom: 1px solid var(--color-border);
          font-size: 14px;
          line-height: 1.35;
          text-align: left;
        }
        .faculty-profile-card .kv-row:last-child {
          border-bottom: 0;
        }
        .faculty-profile-card .kv-label {
          display: inline;
          margin-right: 5px;
          color: var(--color-heading);
          font-weight: 600;
        }
        .faculty-profile-card .kv-value {
          display: inline;
          min-width: 0;
          color: var(--color-heading);
          overflow-wrap: anywhere;
        }
        .faculty-profile-card .read-more-btn {
          display: flex;
          justify-content: center;
          margin-top: 8px;
        }
        .faculty-grid-item {
          margin-top: 20px;
        }
        .faculty-language-title {
          margin: 20px 0 0;
        }
        .faculty-multi-row {
          margin-top: 24px;
        }
        @media (max-width: 991px) {
          .faculty-profile-card .faculty-profile-photo {
            width: 140px !important;
            height: 150px !important;
            min-width: 140px !important;
            min-height: 150px !important;
            max-width: 140px !important;
            max-height: 150px !important;
          }
          .faculty-profile-card .kv-row {
            padding: 6px 0;
          }
        }
        @media (max-width: 575px) {
          .faculty-profile-card .faculty-profile-photo {
            width: 130px !important;
            height: 140px !important;
            min-width: 130px !important;
            min-height: 140px !important;
            max-width: 130px !important;
            max-height: 140px !important;
          }
          .faculty-profile-card .content {
            padding-right: 14px !important;
            padding-left: 14px !important;
          }
          .faculty-profile-card .content .main-sub-ti {
            font-size: 16px;
          }
        }
        .commerce-faculty .rbt-team {
          border: 1px solid var(--color-border);
          border-radius: var(--radius-big);
          overflow: visible;
        }
        .commerce-faculty .rbt-team .content {
          flex: 1;
          min-width: 0;
          text-align: center;
          padding-inline: 20px !important;
        }
        .commerce-faculty .kv-card {
          margin-top: 8px;
          min-width: 0;
        }
        .commerce-faculty .kv-list {
          display: block;
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .commerce-faculty .kv-row {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 5px;
          padding: 7px 0;
          margin: 0;
          border-bottom: 1px solid var(--color-border);
          text-align: left;
        }
        .commerce-faculty .kv-row:last-child { border-bottom: 0; }
        .commerce-faculty .kv-label {
          display: flex;
          align-items: baseline;
          gap: 8px;
          width: 100%;
          font-weight: 600;
          white-space: normal;
        }
        .commerce-faculty .kv-label i {
          flex: 0 0 1.2em;
          text-align: center;
        }
        .commerce-faculty .kv-value {
          display: block;
          width: auto;
          min-width: 0;
          margin-inline-start: calc(1.2em + 8px);
          white-space: normal;
          overflow-wrap: anywhere;
          text-align: left;
        }
        .commerce-faculty .kv-link { text-decoration: underline; }
        .commerce-faculty .kv-row {
          font-size: 14px;
          line-height: 1.35;
        }
        .commerce-faculty .kv-value {
          text-align: left;
        }
      `}</style>
    </>
  );
};

export default FacultyPage;
