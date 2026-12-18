
"use client";

import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  Autoplay,
  Navigation,
  Pagination,
  A11y,
} from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import "./recognitions.css";

const recognitions = [
  {
    id: 1,
    label: "UGC Recognition",
    value: "2008",
    title: "Deemed to be University",
    description:
      "Karpagam Academy of Higher Education is conferred with Deemed to be University status under Section 3 of the UGC Act, 1956 in 2008.",
    icon: "landmark",
  },
  {
    id: 2,
    label: "NAAC Accreditation",
    value: "A+",
    title: "NAAC Accredited",
    description:
      "Accredited with A+ Grade by NAAC in the second cycle.",
    icon: "award",
  },
  {
    id: 3,
    label: "NIRF Ranking 2025",
    value: "101–150",
    title: "University Rank Band",
    description:
      "India Rankings 2025: University Rank Band by NIRF, Ministry of Education, Government of India.",
    icon: "trophy",
  },
  {
    id: 4,
    label: "Innovation Ranking",
    value: "★★★★",
    title: "Four-Star Ranking",
    description:
      "Recognised with a Four-Star Rank for innovation by the Ministry of Education, Government of India.",
    icon: "bulb",
  },
  {
    id: 5,
    label: "AIU Membership",
    value: "AIU",
    title: "Recognised Member",
    description:
      "Member of the Association of Indian Universities.",
    icon: "graduation",
  },
  {
    id: 6,
    label: "ISO Certification",
    value: "9001:2015",
    title: "Quality Management System",
    description:
      "ISO 9001:2015 certified for Quality Management System.",
    icon: "shield",
  },
  {
    id: 7,
    label: "ISO Certification",
    value: "14001:2015",
    title: "Environment Management System",
    description:
      "ISO 14001:2015 certified for Environment Management System.",
    icon: "leaf",
  },
  {
    id: 8,
    label: "UGC Approval",
    value: "UGC",
    title: "Approved Academic Programmes",
    description:
      "Arts, Science, Commerce and Performing Arts programmes approved by UGC.",
    icon: "graduation",
  },
  {
    id: 9,
    label: "Architecture Approval",
    value: "COA",
    title: "Council of Architecture",
    description:
      "Architecture programmes approved by the Council of Architecture.",
    icon: "landmark",
  },
  {
    id: 10,
    label: "Pharmacy Approval",
    value: "PCI",
    title: "Pharmacy Council of India",
    description:
      "Pharmacy programmes approved by the Pharmacy Council of India.",
    icon: "medical",
  },
  {
    id: 11,
    label: "Technical Education Approval",
    value: "AICTE",
    title: "AICTE Approved Programmes",
    description:
      "Engineering, Design, Planning, BCA, BBA, MCA and MBA programmes approved by AICTE.",
    icon: "settings",
  },
  {
    id: 12,
    label: "Research Recognition",
    value: "DSIR",
    title: "SIRO Recognition",
    description:
      "DSIR recognised Research Institution (SIRO).",
    icon: "research",
  },
  {
    id: 13,
    label: "Institution Innovation",
    value: "IIC",
    title: "Institution Innovation Council",
    description:
      "MHRD approved Institution Innovation Council (IIC).",
    icon: "bulb",
  },
  {
    id: 14,
    label: "Animal House Approval",
    value: "CPCSEA",
    title: "Approved Animal House",
    description:
      "CPCSEA, Government of India approved Animal House.",
    icon: "shield",
  },
  {
    id: 15,
    label: "Drug Testing Laboratory",
    value: "DTL",
    title: "Approved Testing Laboratory",
    description:
      "Drug Testing Laboratory approved by the Drug Controller of Tamil Nadu.",
    icon: "research",
  },
  {
    id: 16,
    label: "Research Infrastructure",
    value: "DST-FIST",
    title: "Department Recognition",
    description:
      "DST-FIST status to the Departments of Biotechnology and Electrical Sciences.",
    icon: "research",
  },
  {
    id: 17,
    label: "National Service Scheme",
    value: "NSS",
    title: "National Service Scheme",
    description:
      "NSS approved by the Ministry of Youth Affairs, Government of India.",
    icon: "users",
  },
  {
    id: 18,
    label: "National Cadet Corps",
    value: "NCC",
    title: "National Cadet Corps",
    description:
      "NCC approved by the Ministry of Defence, Government of India.",
    icon: "shield",
  },
];

const icons = {
  landmark: (
    <>
      <path d="M3 10h18L12 3 3 10Z" />
      <path d="M5 10v9M10 10v9M14 10v9M19 10v9M3 21h18" />
    </>
  ),

  award: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="m8 14-2 7 6-3 6 3-2-7" />
    </>
  ),

  trophy: (
    <>
      <path d="M8 3h8v7a4 4 0 0 1-8 0V3Z" />
      <path d="M8 5H3v2a5 5 0 0 0 5 5" />
      <path d="M16 5h5v2a5 5 0 0 1-5 5" />
      <path d="M12 14v5M7 21h10" />
    </>
  ),

  bulb: (
    <>
      <path d="M9 18h6M10 22h4" />
      <path d="M9 15a7 7 0 1 1 6 0v3H9Z" />
    </>
  ),

  graduation: (
    <>
      <path d="m2 9 10-5 10 5-10 5-10-5Z" />
      <path d="M6 11v6q6 6 12 0v-6M22 9v8" />
    </>
  ),

  shield: (
    <>
      <path d="m12 3 8 4v6c0 5-8 9-8 9s-8-4-8-9V7l8-4Z" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),

  leaf: (
    <>
      <path d="M20 4C8 4 3 9 3 15a6 6 0 0 0 6 6C15 21 20 15 20 4Z" />
      <path d="M3 21 15 9" />
    </>
  ),

  medical: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M12 7v10M7 12h10" />
    </>
  ),

  settings: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
      <path d="m5 5 3 3m8 8 3 3m0-14-3 3M8 16l-3 3" />
    </>
  ),

  research: (
    <>
      <path d="M9 3h6M10 3v7L4 19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-9V3" />
      <path d="M7 15h10" />
      <circle cx="10" cy="18" r="1" />
    </>
  ),

  users: (
    <>
      <circle cx="9" cy="7" r="3" />
      <path d="M3 20v-3a6 6 0 0 1 12 0v3Z" />
      <path d="M16 4a3 3 0 0 1 0 6M17 13a5 5 0 0 1 4 5v2" />
    </>
  ),
};

export default function RecognitionCards() {
  const [swiperInstance, setSwiperInstance] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!swiperInstance || swiperInstance.destroyed) return;

    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const updateAutoplay = () => {
      if (mediaQuery.matches || isPaused) {
        swiperInstance.autoplay.stop();
      } else {
        swiperInstance.autoplay.start();
      }
    };

    updateAutoplay();

    mediaQuery.addEventListener("change", updateAutoplay);

    return () => {
      mediaQuery.removeEventListener(
        "change",
        updateAutoplay
      );
    };
  }, [swiperInstance, isPaused]);

  return (
    <div className="recognition-carousel">
      <Swiper
        modules={[
          Autoplay,
          Navigation,
          Pagination,
          A11y,
        ]}
        onSwiper={setSwiperInstance}
        spaceBetween={30}
        slidesPerView={3}
        slidesPerGroup={3}
        speed={700}
        rewind={true}
        autoHeight={false}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        pagination={{
          clickable: true,
          dynamicBullets: false,
        }}
        breakpoints={{
          0: {
            slidesPerView: 1,
            slidesPerGroup: 1,
            spaceBetween: 15,
          },
          576: {
            slidesPerView: 2,
            slidesPerGroup: 2,
            spaceBetween: 20,
          },
          992: {
            slidesPerView: 3,
            slidesPerGroup: 3,
            spaceBetween: 30,
          },
        }}
        className="recognition-swiper"
      >
        {recognitions.map((item) => (
          <SwiperSlide key={item.id}>
            <article className="recognition-card">

              <div className="recognition-icon">
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {icons[item.icon]}
                </svg>
              </div>

              <span className="recognition-label">
                {item.label}
              </span>

              <div className="recognition-value">
                {item.value}
              </div>

              <div className="recognition-accent" />

              <h3>{item.title}</h3>

              <p>{item.description}</p>

            </article>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Previous Arrow */}

      <button
        type="button"
        className="recognition-prev"
        aria-label="Previous recognitions"
        onClick={() => swiperInstance?.slidePrev()}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>

      {/* Next Arrow */}

      <button
        type="button"
        className="recognition-next"
        aria-label="Next recognitions"
        onClick={() => swiperInstance?.slideNext()}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>

      {/* Autoplay Control */}

      <button
        type="button"
        className="recognition-autoplay"
        onClick={() => setIsPaused((value) => !value)}
        aria-label={
          isPaused ? "Play carousel" : "Pause carousel"
        }
      >
        {isPaused ? "Play" : "Pause"}
      </button>

    </div>
  );
}
