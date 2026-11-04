
"use client";

import { useState } from "react";

const regulations = [
  {
    id: "fascm",
    label: "FASCM",
    ug: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/UG-REGULATIONS-2025-2026-FASCM.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/FASCM-UG-REGULATION-2026-27.pdf",
      },
    ],
    pg: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/PG-REGULATIONS-2025-2026-FASCM.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/FASCM-PG-REGULATION-2026-27.pdf",
      },
    ],
  },
  {
    id: "foe",
    label: "FOE",
    ug: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/UG-REGULATIONS-2025-2026-FOE.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/FOE-UG-REGULATIONS-26-27.pdf",
      },
    ],
    pg: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/PG-REGULATIONS-2025-2026-FOE.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/FOE-PG-REGULATIONS-26-27.pdf",
      },
    ],
  },
  {
    id: "fadp",
    label: "FADP",
    ug: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/UG-REGULATIONS-2025-2026-FADP.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/Arch-REGULATION-2026-27-UG.pdf",
      },
    ],
    pg: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/PG-REGULATIONS-2025-2026-FADP-1.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/Arch-REGULATION-2026-27-PG.pdf",
      },
    ],
  },
  {
    id: "fop",
    label: "FOP",
    ug: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/UG-REGULATIONS-2025-2026-FOP.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/FOP-Regulations-UG-2026-27.pdf",
      },
    ],
    pg: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/PG-REGULATIONS-2025-2026-FOP.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/FOP-Regulations-PG-2026-27.pdf",
      },
    ],
  },
  {
    id: "fpa",
    label: "FPA",
    ug: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/UG-REGULATIONS-2025-2026-FPA.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/FPA-UG-REGULATIONS-26-27-1.pdf",
      },
    ],
    pg: [
      {
        year: "2025 - 2026",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/PG-REGULATIONS-2025-2026-FPA.pdf",
      },
      {
        year: "2026 - 2027",
        url: "https://kahedu.edu.in/n/wp-content/uploads/2026/10/FASCM-PG-REGULATION-2026-27.pdf",
      },
    ],
  },
];

function RegulationSection({ title, documents }) {
  return (
    <section className="regulation-section">
      <h3>{title}</h3>

      <ul className="regulation-documents">
        {documents.map((document) => (
          <li key={document.year}>
            <a
              href={document.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {document.year}
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AcademicRegulationsTabs() {
  const [activeTab, setActiveTab] = useState("fascm");

  const selected = regulations.find(
    (item) => item.id === activeTab
  );

  return (
    <div className="academic-regulations">
      <div className="regulations-tab-list" role="tablist">
        {regulations.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={activeTab === item.id}
            aria-controls={`panel-${item.id}`}
            className={
              activeTab === item.id ? "active" : ""
            }
            onClick={() => setActiveTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        className="regulations-tab-panel"
        role="tabpanel"
        id={`panel-${selected.id}`}
        aria-labelledby={`tab-${selected.id}`}
      >
        <RegulationSection
          title="Undergraduate (UG)"
          documents={selected.ug}
        />

        <RegulationSection
          title="Postgraduate (PG)"
          documents={selected.pg}
        />
      </div>
    </div>
  );
}
