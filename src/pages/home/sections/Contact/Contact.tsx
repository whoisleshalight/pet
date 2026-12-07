import { useContext, useId, useRef } from 'react'
import { DeferredResourcesContext } from '../../../../app/preloader/DeferredResourcesContext'
import { PosterScene } from '../../../../features/posterScene/PosterScene'
import type { PosterScenePlayback } from '../../../../features/posterScene/posterScenePlayback'
import { useContactAnimation } from './hooks/useContactAnimation'
import styles from './Contact.module.scss'

const applicationUrl = 'https://app.premotio.com'

export function Contact() {
  const sectionReference = useRef<HTMLElement>(null)
  const playbackReference = useRef<PosterScenePlayback>(null)
  const titleIdentifier = useId()
  const isPageReady = useContext(DeferredResourcesContext)
  const isSceneEnabled = useContactAnimation(sectionReference, playbackReference)

  return (
    <section
      ref={sectionReference}
      id="contact"
      className={styles.contact}
      aria-labelledby={titleIdentifier}
    >
      <PosterScene
        direction="inward"
        isPageReady={isPageReady && isSceneEnabled}
        playbackReference={playbackReference}
      />
      <div className={styles.content}>
        <div className={styles.words}>
          <h2
            id={titleIdentifier}
            className={styles.title}
            aria-label="Put your work in. See where it (moves)"
          >
            <span aria-hidden="true">
              Put your work in. See where{' '}
              <span className={styles.bracket}>
                it (<span className={styles.marquee}>
                  <span className={styles.marqueeSizer}>moves</span>
                  <span className={styles.marqueeTrack} data-contact-marquee>
                    <span className={styles.marqueeWord}>moves</span>
                    <span className={styles.marqueeWord}>moves</span>
                  </span>
                </span>)
              </span>
            </span>
          </h2>
          <p className={styles.description}>
            No signup. No setup. Nothing to configure first.
          </p>
        </div>
        <div className={styles.actions}>
          <a
            className={`${styles.actionLink} ${styles.primaryLink}`}
            href={applicationUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.actionContent}>
              <span className={styles.leadingArrow} aria-hidden="true">→</span>
              <span className={styles.actionLabel}>Start creating</span>
              <span className={styles.trailingArrow} aria-hidden="true">→</span>
            </span>
          </a>
          <a
            className={`${styles.actionLink} ${styles.secondaryLink}`}
            href={applicationUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.actionContent}>
              <span className={styles.leadingArrow} aria-hidden="true">→</span>
              <span className={styles.actionLabel}>Explore presets</span>
              <span className={styles.trailingArrow} aria-hidden="true">→</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
