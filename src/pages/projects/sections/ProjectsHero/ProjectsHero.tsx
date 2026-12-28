import { useContext, useRef } from "react";
import { portfolio } from "../../../../config/portfolio";
import { InitialLoadingContext } from "../../../../features/resourceLoading/InitialLoadingContext";
import { useProjectsHeroAnimation } from "./hooks/useProjectsHeroAnimation";
import { useDecorativeVideo } from "./hooks/useDecorativeVideo";
import showreel from "./assets/showreel.mp4";
import showreelPoster from "./assets/showreel-poster.webp";
import styles from "./ProjectsHero.module.scss";

const creativeWords = ["ideas", "websites", "experiences"];

export function ProjectsHero() {
  const sectionReference = useRef<HTMLElement>(null);
  const previewReference = useRef<HTMLVideoElement>(null);
  const isPageReady = !useContext(InitialLoadingContext);

  useDecorativeVideo(previewReference, isPageReady);
  useProjectsHeroAnimation(sectionReference, isPageReady);

  return (
    <section ref={sectionReference} className={styles.hero} data-projects-hero>
      <div className={styles.introduction}>
        <h1 className={styles.heading} aria-label="Let’s create websites together.">
          <span className={styles.lead} aria-hidden="true" data-projects-lead>
            <span>Let’s create</span>
            <span className={styles.wordViewport}>
              {creativeWords.map((word) => {
                return (
                  <span key={word} className={styles.changingWord} data-creative-word>
                    {word}
                  </span>
                );
              })}
            </span>
          </span>
          <span className={styles.together} aria-hidden="true" data-projects-together>
            together.
          </span>
        </h1>
        <p className={styles.description} data-projects-description>
          I build websites that connect your ideas with the people who matter. Thoughtful design, purposeful motion.{" "}
          <strong>One pixel at a time.</strong>
        </p>
      </div>

      <div className={styles.reel} data-projects-reel aria-hidden="true">
        <div className={styles.reelArtwork}>
          <span className={styles.wordmark}>{portfolio.firstName}</span>
          <video
            ref={previewReference}
            className={styles.preview}
            src={showreel}
            poster={showreelPoster}
            muted
            loop
            playsInline
            preload="metadata"
            tabIndex={-1}
            disablePictureInPicture
          />
        </div>
      </div>
    </section>
  );
}
