"use client";
import styles from "./HomeFeatures.module.css";
import { getLinkTarget } from "@/utils/functions.utils";

export default function HomeFeatureCard({ image, title, text, link, target }) {
  return (
    <div className={styles.card}>
      <div className={styles.imageWrap}>
        <img src={image} alt={title} />
      </div>

      <div className={styles.content}>
        <h4>
          <span className={styles.bar}></span>
          <a href={link} target={getLinkTarget(link, target)} className={styles.titleLink}>
            {title}
          </a>
        </h4>

        <p>{text}</p>
      </div>
    </div>
  );
}
