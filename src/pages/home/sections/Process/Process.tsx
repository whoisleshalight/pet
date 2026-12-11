import { Fragment, useId, useRef } from "react";
import { DescriptionWords } from "../../../../components/animations/TextReveal/DescriptionWords";
import { Container } from "../../../../components/ui/Container/index";
import { Section } from "../../../../components/ui/Section/index";
import { useProcessAnimation } from "./hooks/useProcessAnimation";
import { processSteps } from "./processSteps";
import styles from "./Process.module.scss";

const timelineTicks = Array.from({ length: 12 }, (_, index) => {
  return String(index + 1).padStart(2, "0");
});

const introductionCopy = "From the first conversation to the final detail. Four connected phases, one clear direction — built together.";

export function Process() {
  const headingId = useId();
  const sectionReference = useRef<HTMLElement>(null);

  useProcessAnimation(sectionReference);

  return (
    <Section ref={sectionReference} className={styles.process} aria-labelledby={headingId}>
      <Container className={styles.processContainer}>
        <header className={styles.introduction}>
          <h2 id={headingId} className={styles.title} aria-label="The Process">
            {["The", "Process"].map((word, wordIndex) => {
              return (
                <Fragment key={word}>
                  {wordIndex > 0 && " "}
                  <span className={styles.titleWord} aria-hidden="true">
                    {Array.from(word).map((letter, letterIndex) => {
                      return (
                        <span key={`${word}-${letterIndex}`} className={styles.titleLetter}>
                          {letter}
                        </span>
                      );
                    })}
                  </span>
                </Fragment>
              );
            })}
          </h2>

          <p className={styles.introductionCopy} data-process-text="body" aria-label={introductionCopy}>
            <DescriptionWords text={introductionCopy} />
          </p>
        </header>

        <div className={styles.timeline} aria-hidden="true">
          <span className={styles.timelineRule} />
          <div className={styles.timelineChart}>
            <div className={styles.guides}>
              {timelineTicks.map((tick) => {
                return <span key={tick} className={styles.guide} />;
              })}
            </div>

            <span className={styles.playhead} />

            <ol className={styles.timelineRows}>
              {processSteps.map((step, stepIndex) => {
                return (
                  <li key={step.id} className={`${styles.bar} ${styles[step.id]}`}>
                    <span className={styles.barFill} />
                    <span className={styles.barLabel}>
                      <span className={styles.barNumber}>{String(stepIndex + 1).padStart(2, "0")}</span>
                      <span className={styles.barTitle}>{step.title}</span>
                      <span className={styles.barArrow}>↗</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className={styles.scale}>
            {timelineTicks.map((tick) => {
              return (
                <span key={tick} className={styles.tick}>
                  <span className={styles.tickMark} />
                  <span className={styles.tickLabel}>{tick}</span>
                </span>
              );
            })}
          </div>
        </div>

        <ol className={styles.steps}>
          {processSteps.map((step, stepIndex) => {
            return (
              <li key={step.id} className={styles.step}>
                <span className={styles.stepRule} aria-hidden="true" />
                <span className={styles.stepNumber} data-process-text="heading" aria-hidden="true">
                  / {String(stepIndex + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.stepTitle} data-process-text="heading">
                  {step.title}
                </h3>
                <p className={styles.stepDescription} data-process-text="body" aria-label={step.description}>
                  <DescriptionWords text={step.description} />
                </p>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}
