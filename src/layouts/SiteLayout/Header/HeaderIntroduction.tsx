import type { CSSProperties, RefObject } from "react";
import { portfolio } from "../../../config/portfolio";
import { getAnimatedLetters } from "./getAnimatedLetters";
import styles from "./HeaderIntroduction.module.scss";

type RevealStyle = CSSProperties & {
  "--reveal-index": number;
  "--word-index"?: number;
};

type HeaderIntroductionProps = {
  titleReference: RefObject<HTMLDivElement | null>;
  descriptionReference: RefObject<HTMLDivElement | null>;
};

export function HeaderIntroduction({ titleReference, descriptionReference }: HeaderIntroductionProps) {
  return (
    <>
      <div ref={titleReference} className={styles.siteHeaderTitle}>
        <h1 className={styles.siteHeaderName}>
          {[portfolio.firstName, portfolio.lastName].map((name, nameIndex) => {
            const letters = getAnimatedLetters(name);

            return (
              <span className={styles.siteHeaderWordMask} key={nameIndex}>
                <span className={styles.siteHeaderWord}>
                  {letters.map((letter, letterIndex) => {
                    const revealStyle: RevealStyle = {
                      "--word-index": nameIndex,
                      "--reveal-index": nameIndex === 0 ? letterIndex : letters.length - letterIndex - 1,
                    };

                    return (
                      <span className={styles.siteHeaderLetter} key={letterIndex}>
                        <span className={styles.siteHeaderLetterContent}>
                          <span className={styles.siteHeaderLetterReveal} style={revealStyle}>
                            {letter}
                          </span>
                        </span>
                      </span>
                    );
                  })}
                </span>
              </span>
            );
          })}
        </h1>
      </div>
      <div ref={descriptionReference} className={styles.siteHeaderDescription}>
        <p className={styles.siteHeaderDescriptionContent}>
          {[portfolio.role, ...portfolio.introduction].map((line, lineIndex) => {
            const revealStyle: RevealStyle = { "--reveal-index": lineIndex };

            return (
              <span key={line} className={styles.siteHeaderDescriptionLine} style={revealStyle}>
                <span className={styles.siteHeaderDescriptionReveal}>{line}</span>
              </span>
            );
          })}
        </p>
      </div>
    </>
  );
}
