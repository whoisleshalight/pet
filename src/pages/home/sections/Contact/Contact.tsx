import { useContext, useRef } from "react";
import { Link } from "react-router";
import { routePaths } from "../../../../app/router/routePaths";
import { DeferredResourcesContext } from "../../../../features/resourceLoading/DeferredResourcesContext";
import { PosterScene } from "../../../../features/posterScene/PosterScene";
import type { PosterScenePlayback } from "../../../../features/posterScene/posterScenePlayback";
import { useContactAnimation } from "./hooks/useContactAnimation";
import styles from "./Contact.module.scss";

export function Contact() {
  const sectionReference = useRef<HTMLElement>(null);
  const playbackReference = useRef<PosterScenePlayback>(null);
  const isPageReady = useContext(DeferredResourcesContext);
  useContactAnimation(sectionReference, playbackReference);

  return (
    <section ref={sectionReference} id="contact" className={styles.contact}>
      <PosterScene direction="inward" isPageReady={isPageReady} playbackReference={playbackReference} />
      <div className={styles.content}>
        <div className={styles.words}>
          <h2 className={styles.title} aria-label="Your next website starts with a (hello).">
            <span aria-hidden="true">
              Your next website starts with a{" "}
              <span className={styles.bracket}>
                (
                <span className={styles.marquee}>
                  <span className={styles.marqueeSizer}>hello</span>
                  <span className={styles.marqueeTrack} data-contact-marquee>
                    <span className={styles.marqueeWord}>hello</span>
                    <span className={styles.marqueeWord}>hello</span>
                    <span className={styles.marqueeWord}>hello</span>
                  </span>
                </span>
                ).
              </span>
            </span>
          </h2>
          <p className={styles.description}>From the first idea to launch, I design and build websites that work for you.</p>
        </div>
        <div className={styles.actions}>
          <Link viewTransition className={`${styles.actionLink} ${styles.primaryLink}`} to={routePaths.contact}>
            <span className={styles.actionContent}>
              <span className={styles.leadingArrow}>→</span>
              <span className={styles.actionLabel}>Start a project</span>
              <span className={styles.trailingArrow}>→</span>
            </span>
          </Link>
          <Link viewTransition className={`${styles.actionLink} ${styles.secondaryLink}`} to={routePaths.projects}>
            <span className={styles.actionContent}>
              <span className={styles.leadingArrow}>→</span>
              <span className={styles.actionLabel}>View my work</span>
              <span className={styles.trailingArrow}>→</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
