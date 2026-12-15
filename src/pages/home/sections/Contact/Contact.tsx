import { Fragment, useContext, useRef } from "react";
import { Link } from "react-router";
import { routePaths } from "../../../../app/router/routePaths";
import { DeferredResourcesContext } from "../../../../features/resourceLoading/DeferredResourcesContext";
import { PosterScene } from "../../../../features/posterScene/PosterScene";
import type { PosterScenePlayback } from "../../../../features/posterScene/posterScenePlayback";
import { useContactAnimation } from "./hooks/useContactAnimation";
import styles from "./Contact.module.scss";

const titleWords = "Your next website starts with a (hello).".split(" ");
const descriptionText = "From the first idea to launch, I design and build websites that work for you.";
const descriptionWords = descriptionText.split(" ");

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
          <h2 className={styles.title} aria-label="Your next website starts with a (hello)." data-contact-text>
            <span aria-hidden="true">
              {titleWords.map((word, wordIndex) => {
                return (
                  <Fragment key={word}>
                    {wordIndex > 0 && " "}
                    <span className={styles.textWord}>
                      {Array.from(word).map((character, characterIndex) => {
                        return (
                          <span key={`${character}-${characterIndex}`} className={styles.textCharacter} data-contact-character>
                            {character}
                          </span>
                        );
                      })}
                    </span>
                  </Fragment>
                );
              })}
            </span>
          </h2>
          <p className={styles.description} data-contact-text="description">
            <span className={styles.descriptionAccessible}>{descriptionText}</span>
            <span aria-hidden="true">
              {descriptionWords.map((word, wordIndex) => {
                return (
                  <Fragment key={`${word}-${wordIndex}`}>
                    {wordIndex > 0 && " "}
                    <span className={styles.textWord}>
                      {Array.from(word).map((character, characterIndex) => {
                        return (
                          <span key={`${character}-${characterIndex}`} className={styles.textCharacter} data-contact-character>
                            {character}
                          </span>
                        );
                      })}
                    </span>
                  </Fragment>
                );
              })}
            </span>
          </p>
        </div>
        <div className={styles.actions} data-contact-actions>
          <Link viewTransition className={`${styles.actionLink} ${styles.primaryLink}`} to={routePaths.contact} data-contact-action>
            <span className={styles.actionContent} data-contact-action-content>
              <span className={styles.leadingArrow}>→</span>
              <span className={styles.actionLabel}>Start a project</span>
              <span className={styles.trailingArrow}>→</span>
            </span>
          </Link>
          <Link viewTransition className={`${styles.actionLink} ${styles.secondaryLink}`} to={routePaths.projects} data-contact-action>
            <span className={styles.actionContent} data-contact-action-content>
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
