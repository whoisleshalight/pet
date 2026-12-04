import { useId, useRef } from 'react'
import { routePaths } from '../../../../app/router/routePaths'
import { ArrowLink } from '../../../../components/ui/ArrowLink'
import { Container } from '../../../../components/ui/Container'
import { Section } from '../../../../components/ui/Section'
import { useNotFoundAnimation } from './hooks/useNotFoundAnimation'
import { useScannerLineAnimation } from './hooks/useScannerLineAnimation'
import styles from './NotFoundHero.module.scss'

const digitReels = [
  { id: 'first', digits: [4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4] },
  { id: 'middle', digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0] },
  { id: 'last', digits: [4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4] },
]

export function NotFoundHero() {
  const titleIdentifier = useId()
  const descriptionIdentifier = useId()
  const sectionReference = useRef<HTMLElement>(null)
  const scannerReference = useRef<HTMLDivElement>(null)

  useNotFoundAnimation(sectionReference)
  useScannerLineAnimation({
    sectionReference,
    scannerReference,
  })

  return (
    <Section
      ref={sectionReference}
      className={styles.section}
      aria-labelledby={titleIdentifier}
      aria-describedby={descriptionIdentifier}
    >
      <Container className={styles.container}>
        <h1
          id={titleIdentifier}
          className={styles.statusCode}
          aria-label="404"
        >
          <span className={styles.digits} aria-hidden="true">
            {digitReels.map((reel) => {
              return (
                <span key={reel.id} className={styles.digitViewport}>
                  <span className={styles.digitTrack}>
                    {reel.digits.map((digit, digitIndex) => {
                      return (
                        <span
                          key={`${reel.id}-${digitIndex}`}
                          className={styles.digit}
                        >
                          {digit}
                        </span>
                      )
                    })}
                  </span>
                </span>
              )
            })}
          </span>
          <span className={styles.gradientOverlay} aria-hidden="true">
            <span className={styles.darkGradient} />
            <span className={styles.lightGradient} />
          </span>
        </h1>

        <div className={styles.description}>
          <p id={descriptionIdentifier} className={styles.message}>
            This page doesn’t exist, but the rest of the site does.
          </p>
          <ArrowLink
            className={styles.homeLink}
            to={routePaths.home}
            arrowPosition="end"
          >
            Go back home
          </ArrowLink>
        </div>
      </Container>
      <div ref={scannerReference} className={styles.scanner} aria-hidden="true">
        <span className={styles.scannerTrail} />
        <span className={styles.scannerLine} />
      </div>
    </Section>
  )
}
