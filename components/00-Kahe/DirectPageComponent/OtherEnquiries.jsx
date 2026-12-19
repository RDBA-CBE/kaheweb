import Link from "next/link";
import {
  BriefcaseBusiness,
  GraduationCap,
  Headset,
  ArrowRight
} from "lucide-react";

import styles from "./OtherEnquiries.module.css";

const icons = {
  placement: BriefcaseBusiness,
  admissions: GraduationCap,
  contact: Headset
};

export default function OtherEnquiries({ data }) {
  if (!data?.visible) return null;

  return (
    <section className={styles.section} aria-labelledby="other-enquiries-title">
      <div className={styles.heading}>
        <span className={styles.eyebrow}>{data.eyebrow || "Admission support"}</span>
        <h2 id="other-enquiries-title">{data.title}</h2>
        <p>{data.description}</p>
      </div>

      <div className={styles.grid}>
        {data.items?.map((item, index) => {
          const Icon = icons[item.icon] || Headset;

          return (
            <article className={styles.card} key={item.id}>
              <div className={styles.cardTop}>
                <div className={styles.icon} aria-hidden="true">
                  <Icon size={27} strokeWidth={1.8} />
                </div>
                <span className={styles.cardNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <h3>{item.title}</h3>
              <p>{item.content}</p>

              <Link
                href={item.btnLink}
                className={styles.button}
              >
                {item.btn}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}