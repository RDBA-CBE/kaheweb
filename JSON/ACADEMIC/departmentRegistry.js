import deptArchitecture from "./Architecture/dept_of_architecture.json";
import deptAiDs from "./Arts/dept_of_ai_ds.json";
import deptAstrology from "./Arts/dept_of_astrology.json";
import deptBiochemistry from "./Arts/dept_of_biochemistry.json";
import deptBiotechnology from "./Arts/dept_of_biotechnology.json";
import deptCa from "./Arts/dept_of_ca.json";
import deptChemistry from "./Arts/dept_of_chemistry.json";
import deptCommerce from "./Arts/dept_of_commerce.json";
import deptCommerceIt from "./Arts/dept_of_commerce_it.json";
import deptCs from "./Arts/dept_of_cs.json";
import deptCt from "./Arts/dept_of_ct.json";
import deptIt from "./Arts/dept_of_it.json";
import deptLanguage from "./Arts/dept_of_language.json";
import deptManagement from "./Arts/dept_of_management.json";
import deptMaths from "./Arts/dept_of_maths.json";
import deptMicro from "./Arts/dept_of_micro.json";
import deptPhysics from "./Arts/dept_of_physics.json";
import deptEngAerospace from "./Engineering/dept_of_aerospace_eng.json";
import deptEngArtificial from "./Engineering/dept_of_artificial_eng.json";
import deptEngBiomedical from "./Engineering/dept_of_biomedical_eng.json";
import deptEngBiotech from "./Engineering/dept_of_biotech_eng.json";
import deptEngChemical from "./Engineering/dept_of_chemical_eng.json";
import deptEngCivil from "./Engineering/dept_of_civil_eng.json";
import deptEngCompSci from "./Engineering/dept_of_compsci_eng.json";
import deptEngCsbs from "./Engineering/dept_of_computer_science_business_systems.json";
import deptEngCyberSecurity from "./Engineering/dept_of_cyber_security.json";
import deptEngEee from "./Engineering/dept_of_electrical_electronics_eng.json";
import deptEngEce from "./Engineering/dept_of_electronics_communication_eng.json";
import deptEngFoodTech from "./Engineering/dept_of_food_tech.json";
import deptEngMech from "./Engineering/dept_of_mech.json";
import deptEngScienceHumanities from "./Engineering/dept_of_science_huminity.json";
import deptPerformingArts from "./Performing-Arts/dept_of_performing_arts.json";
import deptPharmacy from "./Pharmacy/dept_of_pharmacy.json";
import campusEvents from "../campus/campusEvents.json";

const DEPARTMENT_DATA = [
  deptArchitecture,
  deptAiDs,
  deptAstrology,
  deptBiochemistry,
  deptBiotechnology,
  deptCa,
  deptChemistry,
  deptCommerce,
  deptCommerceIt,
  deptCs,
  deptCt,
  deptIt,
  deptLanguage,
  deptManagement,
  deptMaths,
  deptMicro,
  deptPhysics,
  deptEngAerospace,
  deptEngArtificial,
  deptEngBiomedical,
  deptEngBiotech,
  deptEngChemical,
  deptEngCivil,
  deptEngCompSci,
  deptEngCsbs,
  deptEngCyberSecurity,
  deptEngEee,
  deptEngEce,
  deptEngFoodTech,
  deptEngMech,
  deptEngScienceHumanities,
  deptPerformingArts,
  deptPharmacy,
];

const normalizeSlug = (slug = "") =>
  decodeURIComponent(String(slug || "")).trim().toLowerCase();

const indexBySlug = (items) =>
  items.reduce((acc, item) => {
    if (item?.slug) {
      acc[normalizeSlug(item.slug)] = item;
    }
    return acc;
  }, {});

const collectTab = (tabName) =>
  indexBySlug(
    DEPARTMENT_DATA.map((dept) =>
      dept?.tabContent?.find((t) => t?.tab === tabName)
    ).filter(Boolean)
  );

const FACULTY_BY_SLUG = collectTab("Faculty");
const PUBLICATIONS_BY_SLUG = collectTab("Publications");
const EVENTS_BY_SLUG = collectTab("Events");
const PLACEMENTS_BY_SLUG = collectTab("placements");
const LABORATORY_BY_SLUG = collectTab("Laboratory");

const GALLERY_INFRA_BY_SLUG = indexBySlug(
  DEPARTMENT_DATA.map((dept) =>
    dept?.tabContent
      ?.find((t) => t?.tab === "Infrastructure")
      ?.items?.find((i) => i?.type === "gallery")
  ).filter(Boolean)
);
const GALLERY_DEPT_BY_SLUG = collectTab("gallery");
const GALLERY_RESEARCH_BY_SLUG = collectTab("research");
const CAMPUS_GALLERY_BY_SLUG = indexBySlug(campusEvents?.galleryItmes || []);

export const getFacultyBySlug = (slug = "") =>
  FACULTY_BY_SLUG[normalizeSlug(slug)] || null;

export const getAllFacultySlugs = () => Object.keys(FACULTY_BY_SLUG);

export const getDepartmentContentBySlug = (kind, slug = "", variant = "") => {
  const key = normalizeSlug(slug);
  if (!key) return null;

  switch (kind) {
    case "faculty":
      return FACULTY_BY_SLUG[key] || null;
    case "publications":
      return PUBLICATIONS_BY_SLUG[key] || null;
    case "events":
      return EVENTS_BY_SLUG[key] || null;
    case "placements":
      return PLACEMENTS_BY_SLUG[key] || null;
    case "labotory":
      return LABORATORY_BY_SLUG[key] || null;
    case "gallery": {
      const normalizedVariant = String(variant || "").trim().toLowerCase();
      if (normalizedVariant === "infra") return GALLERY_INFRA_BY_SLUG[key] || null;
      if (normalizedVariant === "research") return GALLERY_RESEARCH_BY_SLUG[key] || null;
      if (normalizedVariant === "department") return GALLERY_DEPT_BY_SLUG[key] || null;
      return (
        GALLERY_DEPT_BY_SLUG[key] ||
        GALLERY_INFRA_BY_SLUG[key] ||
        GALLERY_RESEARCH_BY_SLUG[key] ||
        null
      );
    }
    case "campus-gallery":
      return CAMPUS_GALLERY_BY_SLUG[key] || null;
    default:
      return null;
  }
};
