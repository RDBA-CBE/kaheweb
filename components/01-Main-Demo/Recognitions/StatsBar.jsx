
export default function StatsBar() {
  const stats = [
    {
      value: "1990",
      label: "Established",
      icon: "established",
    },
    {
      value: "250+",
      label: "Acres of Green Campus",
      icon: "campus",
    },
    {
      value: "50,000+",
      label: "Students",
      icon: "students",
    },
    {
      value: "120+",
      label: "Departments",
      icon: "departments",
    },
  ];

  const icons = {
    established: (
      <>
        <path d="M3 10h18L12 3 3 10Z" />
        <path d="M5 10v9M10 10v9M14 10v9M19 10v9" />
        <path d="M3 21h18" />
      </>
    ),

    campus: (
      <>
        <path d="m12 2-5 7h3l-5 7h14l-5-7h3Z" />
        <path d="M12 16v6" />
        <path d="m4 7-3 5h3m16-5 3 5h-3" />
      </>
    ),

    students: (
      <>
        <path d="m2 9 10-5 10 5-10 5-10-5Z" />
        <path d="M6 11v6q6 6 12 0v-6" />
        <path d="M22 9v8" />
      </>
    ),

    departments: (
      <>
        <rect x="3" y="3" width="12" height="18" rx="1" />
        <path d="M15 9h6v12h-6" />
        <path d="M7 7h1m3 0h1M7 11h1m3 0h1" />
        <path d="M7 15h1m3 0h1M18 13h1M18 17h1" />
      </>
    ),
  };

  return (
    <div className="stats-fullwidth">
      <div className="stats-inner">

        {stats.map((item) => (
          <div className="stat-item" key={item.icon}>

            <div className="stat-icon">
              <svg
                width="42"
                height="42"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {icons[item.icon]}
              </svg>
            </div>

            <div className="stat-value">
              {item.value}
            </div>

            <div className="stat-accent" />

            <p>{item.label}</p>

          </div>
        ))}

      </div>
    </div>
  );
}
