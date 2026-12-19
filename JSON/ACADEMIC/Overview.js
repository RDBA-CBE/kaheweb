import MegaMenu from "@/data/kahe/MegaMenu.json";

export const overview = {
  title: "ACADEMICS",
  content:
    "Karpagam Academy of Higher Education was founded with the mission to impart value based and holistic education that enriches the knowledge and skills of students and empowering their lives by way of educating is what is truly believed at Karpagam.",
  recognition: "RECOGNITION",
  recognitionContent: [
    "Karpagam Academy of Higher Education is conferred with Deemed to be University status under Section 3 of UGC Act, 1956 in 2008.",
    "Member of Association of Indian Universities.",
    "Accredited with A+ Grade by NAAC in the Second cycle.",
    "India Rankings 2025: University (Rank-band: 101-150), by the NIRF, Ministry of Education, Government of India.",
    "NIRF Innovation Ranking: Our institution is ranked as Four-star by the Ministry of Education, Government of India.",
    "ISO 9001:2015 Certified (Quality Management System).",
    "ISO 14001:2015 Certified (Environment Management System).",
    "Arts, Science, Commerce, and Performing Arts programmes approved by UGC.",
    "Architecture programmes approved by the Council of Architecture.",
    "Pharmacy programmes approved by the Pharmacy Council of India.",
    "Engineering, Design, Planning, BCA, BBA, MCA & MBA programmes approved by AICTE.",
    "DSIR-recognized Research Institution (SIRO).",
    "MHRD-approved Institution Innovation Council (IIC).",
    "CPCSEA (Government of India) approved Animal House.",
    "Drug Testing Laboratory approved by the Drug Controller of Tamil Nadu.",
    "DST-FIST status to Department of Biotechnology & Electrical Sciences.",
    "NSS approved by the Ministry of Youth Affairs, Government of India.",
    "NCC approved by the Ministry of Defence, Government of India.",
  ],
};

const mapLevel3Item = (grand) => ({
  name: grand.title,
  link: grand.link,
  ...(grand.target ? { target: grand.target } : {}),
});

const mapLevel2Item = (sub, nestedExtras = {}) => {
  const rawChildren = sub.children || sub.sub_children || [];
  const mappedChildren = rawChildren.map(mapLevel3Item);
  const extraChildren = nestedExtras[sub.title] || [];

  // Keep parent department reachable when MegaMenu uses sub_children on a real page link
  const needsSelfOverview =
    sub.sub_children?.length > 0 &&
    sub.link &&
    sub.link !== "#" &&
    sub.link !== "/#" &&
    !mappedChildren.some((c) => c.name === sub.title);

  const combinedChildren = [
    ...(needsSelfOverview ? [{ name: sub.title, link: sub.link }] : []),
    ...mappedChildren,
    ...extraChildren,
  ];

  return {
    name: sub.title,
    link: sub.link,
    ...(sub.target ? { target: sub.target } : {}),
    ...(combinedChildren.length > 0 ? { item: combinedChildren } : {}),
  };
};

const buildMenuFromMegaMenu = (
  menuType,
  titleOverride,
  categoryExtras = {},
  nestedExtras = {}
) => {
  const section = MegaMenu.menuData.find(
    (m) => m.menuType?.toLowerCase() === menuType.toLowerCase()
  );
  if (!section) {
    return { title: titleOverride || menuType, content: [] };
  }

  return {
    title: titleOverride || section.menuTitle,
    content: (section.menuItems || []).map((item) => {
      const mappedChildren = (item.children || []).map((sub) =>
        mapLevel2Item(sub, nestedExtras)
      );
      const extraItems = categoryExtras[item.title] || [];
      const items = [...mappedChildren, ...extraItems];

      return {
        category: item.title,
        link: item.link,
        ...(item.target ? { target: item.target } : {}),
        ...(items.length > 0 ? { items } : {}),
      };
    }),
  };
};

export const subMenu = buildMenuFromMegaMenu(
  "academics",
  "Academics",
  {
    Library: [
      { name: "Overview", link: "/academics/library/" },
      {
        name: "KAHE — Learning Management System (LMS)",
        link: "/academics/library/learning-management-system-lms/",
      },
    ],
  },
  {
    "Supportive Department": [
      {
        name: "Guest Lecture/Seminar Archives",
        link: "/academics/engineering/science-and-humanities/guest-lecture-seminar-archives/",
      },
      {
        name: "Publication Archives",
        link: "/academics/engineering/science-and-humanities/publication-archives/",
      },
    ],
  }
);

export const about = buildMenuFromMegaMenu("about", "About");

export const NonStatutoryCommitee = {
  title: "Non Statutory Committees",
  content: [
    {
      category: "Statutory Committees",
      link: "/statutory-committees",
    },
    {
      category: "Non Statutory Committees",
      items: [
        {
          name: "Overview",
          link: "/non-statutory-committees/",
        },
        {
          name: "Ombudsperson",
          link: "/non-statutory-committees/ombudsperson/",
        },
        {
          name: "Committees",
          link: "/non-statutory-committees/nsc-committees/",
        },
        {
          name: "Cells",
          link: "/non-statutory-committees/nsc-cells/",
        },
      ],
    },
  ],
};

const adminMenuItems =
  MegaMenu.menuData
    .find((m) => m.menuType === "about")
    ?.menuItems?.find((i) => i.title === "Administration")?.children || [];

export const Administration = {
  title: "Administration",
  content: [
    {
      category: "Overview",
      link: "/administration/",
    },
    ...adminMenuItems.map((item) =>
      item.title === "Board of Trustees"
        ? {
            category: item.title,
            items: [
              { name: "Overview", link: "/administration/board-of-trustees/" },
              { name: "President", link: "/administration/board-of-trustees/president/" },
              { name: "Trustees", link: "/administration/board-of-trustees/trustee/" },
              { name: "CEO", link: "/administration/board-of-trustees/ceo/" },
            ],
          }
        : {
            category: item.title,
            link: item.link,
          }
    ),
  ],
};

export const Admissions = buildMenuFromMegaMenu("admissions", "Admissions");

export const Research = buildMenuFromMegaMenu("research", "Research", {
  "Center of Excellence": [
    {
      name: "Overview",
      link: "/research/center-of-excellence/",
    },
    {
      name: "DBT Sponsored Instrument Facilities Under NER (BPMC) Scheme",
      link: "/research/center-of-excellence/dbt-sponsored-instrument-facilities-under-ner-bpmc-scheme/",
    },
  ],
  "Annual Research Congress": [
    {
      name: "Overview",
      link: "/research/annual-research-congress/",
    },
    {
      name: "Annual Research Congress – Archives",
      link: "/research/annual-research-congress-archives/",
    },
  ],
});

export const Examinations = buildMenuFromMegaMenu(
  "examinations",
  "Examinations",
  {
    ESE: [
      {
        name: "Overview",
        link: "/examinations/ese-test/",
      },
      {
        name: "ESE – Archives",
        link: "/examinations/ese-archives/",
      },
    ],
  }
);

export const Placement = buildMenuFromMegaMenu(
  "training & placement",
  "Training & Placement"
);

export const OfficeOfInternationalAffairsJson = buildMenuFromMegaMenu(
  "office of international affairs",
  "Office of International Affairs"
);

export const CampusLife = buildMenuFromMegaMenu("campus life", "Campus Life", {
  "Yugadya Swachh Bharat / NCC / NSS / YRC": [
    {
      name: "Overview",
      link: "/campus-life/yugadya-swachh-bharat-ncc-nss/",
    },
    {
      name: "National Cadet Corps",
      link: "/campus-life/yugadya-swachh-bharat-ncc-nss/national-cadet-corps/",
    },
    {
      name: "Youth Red Cross",
      link: "/campus-life/yugadya-swachh-bharat-ncc-nss/youth-red-cross/",
    },
    {
      name: "National Service Scheme",
      link: "/campus-life/yugadya-swachh-bharat-ncc-nss/national-service-scheme/",
    },
  ],
});
