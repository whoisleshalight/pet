import styles from "./HeaderIntroduction.module.scss";
import type { RefObject } from "react";
import { portfolio } from "../../../config/portfolio";
import { getAnimatedLetters } from "./getAnimatedLetters";

type HeaderIntroductionProps = {
  titleReference: RefObject<HTMLDivElement | null>;
  descriptionReference: RefObject<HTMLDivElement | null>;
};

export function HeaderIntroduction({ titleReference, descriptionReference }: HeaderIntroductionProps) {
  return (
    <>
      <div ref={titleReference} className={styles.siteHeaderTitle}>
        <h1 className={styles.siteHeaderName}>
          {[portfolio.firstName, portfolio.lastName].map((name, nameIndex) => (
            <span className={styles.siteHeaderWordMask} key={nameIndex}>
              <span className={styles.siteHeaderWord}>
                {getAnimatedLetters(name).map((letter, letterIndex) => (
                  <span className={styles.siteHeaderLetter} key={letterIndex}>
                    <span className={styles.siteHeaderLetterContent}>
                      <span className={styles.siteHeaderLetterReveal}>{letter}</span>
                    </span>
                  </span>
                ))}
              </span>
            </span>
          ))}
        </h1>
      </div>
      <div ref={descriptionReference} className={styles.siteHeaderDescription}>
        <p className={styles.siteHeaderDescriptionContent}>
          {[portfolio.role, ...portfolio.introduction].map((line) => (
            <span key={line} className={styles.siteHeaderDescriptionLine}>
              <span className={styles.siteHeaderDescriptionReveal}>{line}</span>
            </span>
          ))}
        </p>
      </div>
    </>
  );
}
