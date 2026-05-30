import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";

const Gal_Pub_Event = ({
  InfraGallery,
  publicationsContent,
  eventsContent,
  galleryContent,
  laboratoryContent,
  placementContent,
  researchFacilities,
  journalContent
  
}) => {
  const router = useRouter();

  const goToGallery = () => {
    sessionStorage.setItem("galleryData", JSON.stringify(InfraGallery));
    sessionStorage.setItem("galleryUrl", window.location.href);
    router.push(`/kahe/gallery/${InfraGallery.slug}`);
  };

  const goToresearch = () => {
    sessionStorage.setItem("galleryData", JSON.stringify(researchFacilities));
    sessionStorage.setItem("galleryUrl", window.location.href);
    router.push(`/kahe/gallery/${researchFacilities.slug}`);
  };

  const goToPublication = () => {
    sessionStorage.setItem(
      "publicationsData",
      JSON.stringify(publicationsContent)
    );
    sessionStorage.setItem("publicationsUrl", window.location.href);
    router.push(`/kahe/publications/${publicationsContent.slug}`);
  };

  const goToEvents = () => {
    sessionStorage.setItem("eventsData", JSON.stringify(eventsContent));
    sessionStorage.setItem("eventsUrl", window.location.href);
    router.push(`/kahe/events/${eventsContent.slug}`);
  };

  const goToDeptGallery = () => {
    sessionStorage.setItem("galleryData", JSON.stringify(galleryContent));
    sessionStorage.setItem("galleryUrl", window.location.href);
    router.push(`/kahe/gallery/${galleryContent.slug}`);
  };

  const goToDeptLabotaory = () => {
    sessionStorage.setItem("labotoryData", JSON.stringify(laboratoryContent));
    sessionStorage.setItem("labotoryUrl", window.location.href);
    router.push(`/kahe/labotory/${laboratoryContent.slug}`);
  };

  const goToPlacement = () => {
    sessionStorage.setItem("placementData", JSON.stringify(placementContent));
    sessionStorage.setItem("placementUrl", window.location.href);
    router.push(`/kahe/placements/${placementContent.slug}`);
  };

   const goToJournals = () => {
    sessionStorage.setItem("journalsData", JSON.stringify(journalContent));
    sessionStorage.setItem("journalsUrl", window.location.href);
    router.push(`/kahe/journals/${journalContent.slug}`);
  };

  return (
    <>
      <div className="section-wid rbt-course-feature-inner">
        <div className="row g-5">
          {InfraGallery && (
            <div
              className="col-lg-4 col-md-6 col-sm-6 col-12"
              onClick={goToGallery} // 👈 On click push to /events
              style={{ cursor: "pointer" }} // 👈 To indicate clickable
            >
              <div className="rbt-cat-box rbt-cat-box-1 image-overlaping-content on-hover-content-visible">
                <div className="inner">
                  <div className="thumbnail">
                    <Image
                      src="/images/Kahe/general/infrastructure-gallery.webp"
                      width={300}
                      height={300}
                      priority
                      alt="Icons Images"
                    />
                  </div>
                  <div className="content">
                    <h5 className="title">Infrastructure Gallery</h5>

                    <div className="read-more-btn">
                      <span className="rbt-btn-link">
                        View <i className="feather-arrow-right"></i>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {researchFacilities && (
            <div
              className="col-lg-4 col-md-6 col-sm-6 col-12"
              onClick={goToresearch} // 👈 On click push to /events
              style={{ cursor: "pointer" }} // 👈 To indicate clickable
            >
              <div className="rbt-cat-box rbt-cat-box-1 image-overlaping-content on-hover-content-visible">
                <div className="inner">
                  <div className="thumbnail">
                    <Image
                      src="/images/Kahe/general/research-facility.webp"
                      width={300}
                      height={300}
                      priority
                      alt="Icons Images"
                    />
                  </div>
                  <div className="content">
                    <h5 className="title">Research Facilities</h5>

                    <div className="read-more-btn">
                      <span className="rbt-btn-link">
                        View <i className="feather-arrow-right"></i>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {publicationsContent && (
            <div
              id="publications"
              className="col-lg-4 col-md-6 col-sm-6 col-12"
              onClick={goToPublication} // 👈 On click push to /events
              style={{ cursor: "pointer" }} // 👈 To indicate clickable
            >
              <div className="rbt-cat-box rbt-cat-box-1 image-overlaping-content on-hover-content-visible">
                <div className="inner">
                  <div className="thumbnail">
                    <Image
                      src="/images/Kahe/general/publications.webp"
                      width={300}
                      height={300}
                      priority
                      alt="Icons Images"
                    />
                  </div>
                  <div className="content">
                    <h3 className="title">Publications</h3>
                    {/* <p className="text-white w-80">Lorem, ipsum dolor sit amet consectetur adipisicing molestias eos quod facere eaque!</p> */}
                    <div className="read-more-btn">
                      <span className="rbt-btn-link">
                        View <i className="feather-arrow-right"></i>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {eventsContent && (
            <div
              id="events"
              className="col-lg-4 col-md-6 col-sm-6 col-12"
              onClick={goToEvents} // 👈 On click push to /events
              style={{ cursor: "pointer" }} // 👈 To indicate clickable
            >
              <div className="rbt-cat-box rbt-cat-box-1 image-overlaping-content on-hover-content-visible">
                <div className="inner">
                  <div className="thumbnail">
                    <Image
                      src="/images/Kahe/general/events.webp"
                      width={300}
                      height={300}
                      priority
                      alt="Icons Images"
                    />
                  </div>
                  <div className="content">
                    <h5 className="title">Events</h5>
                    <div className="read-more-btn">
                      <span className="rbt-btn-link">
                        View <i className="feather-arrow-right"></i>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {galleryContent && (
            <div
              id="gallery"
              className="col-lg-4 col-md-6 col-sm-6 col-12"
              onClick={goToDeptGallery} // 👈 On click push to /gallery
              style={{ cursor: "pointer" }} // 👈 To indicate clickable
            >
              <div className="rbt-cat-box rbt-cat-box-1 image-overlaping-content on-hover-content-visible">
                <div className="inner">
                  <div className="thumbnail">
                    <Image
                      src="/images/Kahe/Innerpages/infra-1.jpg"
                      width={300}
                      height={300}
                      priority
                      alt="Icons Images"
                    />
                  </div>
                  <div className="content">
                    <h5 className="title">Department Gallery</h5>
                    <div className="read-more-btn">
                      <span className="rbt-btn-link">
                        View <i className="feather-arrow-right"></i>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {laboratoryContent && (
            <div
              id="laboratory"
              className="col-lg-4 col-md-6 col-sm-6 col-12"
              onClick={goToDeptLabotaory} // 👈 On click push to /gallery
              style={{ cursor: "pointer" }} // 👈 To indicate clickable
            >
              <div className="rbt-cat-box rbt-cat-box-1 image-overlaping-content on-hover-content-visible">
                <div className="inner">
                  <div className="thumbnail">
                    <Image
                      src="/images/Kahe/Innerpages/infra-1.jpg"
                      width={300}
                      height={300}
                      priority
                      alt="Icons Images"
                    />
                  </div>
                  <div className="content">
                    <h5 className="title">Laboratory Gallery</h5>
                    <div className="read-more-btn">
                      <span className="rbt-btn-link">
                        View <i className="feather-arrow-right"></i>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

           {placementContent && (
            <div
            id="placements"
              className="col-lg-4 col-md-6 col-sm-6 col-12"
              onClick={goToPlacement} // 👈 On click push to /events
              style={{ cursor: "pointer" }} // 👈 To indicate clickable
            >
              <div className="rbt-cat-box rbt-cat-box-1 image-overlaping-content on-hover-content-visible">
                <div className="inner">
                  <div className="thumbnail">
                    <Image
                      src="/images/Kahe/Innerpages/infra-1.jpg"
                      width={300}
                      height={300}
                      priority
                      alt="Icons Images"
                    />
                  </div>
                  <div className="content">
                    <h5 className="title"> Placements</h5>

                    <div className="read-more-btn">
                      <span className="rbt-btn-link">
                        View <i className="feather-arrow-right"></i>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

           {journalContent && (
            <div
            id="journals"
              className="col-lg-4 col-md-6 col-sm-6 col-12"
              onClick={goToJournals} // 👈 On click push to /events
              style={{ cursor: "pointer" }} // 👈 To indicate clickable
            >
              <div className="rbt-cat-box rbt-cat-box-1 image-overlaping-content on-hover-content-visible">
                <div className="inner">
                  <div className="thumbnail">
                    <Image
                      src="/images/Kahe/Innerpages/infra-1.jpg"
                      width={300}
                      height={300}
                      priority
                      alt="Icons Images"
                    />
                  </div>
                  <div className="content">
                    <h5 className="title"> Journals</h5>

                    <div className="read-more-btn">
                      <span className="rbt-btn-link">
                        View <i className="feather-arrow-right"></i>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Gal_Pub_Event;