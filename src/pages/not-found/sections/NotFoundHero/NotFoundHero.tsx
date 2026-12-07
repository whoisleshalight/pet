import { useId, useRef } from 'react'
import { routePaths } from '../../../../app/router/routePaths'
import { ArrowLink } from '../../../../components/ui/ArrowLink'
import { Container } from '../../../../components/ui/Container'
import { Section } from '../../../../components/ui/Section'
import { NotFoundTimeline } from './components/NotFoundTimeline/NotFoundTimeline'
import { useNotFoundAnimation } from './hooks/useNotFoundAnimation'
import styles from './NotFoundHero.module.scss'

export function NotFoundHero() {
  const titleIdentifier = useId()
  const descriptionIdentifier = useId()
  const sectionReference = useRef<HTMLElement>(null)

  useNotFoundAnimation(sectionReference)

  return (
    <Section
      ref={sectionReference}
      className={styles.section}
      aria-labelledby={titleIdentifier}
      aria-describedby={descriptionIdentifier}
    >
      <Container className={styles.container}>
        <h1 id={titleIdentifier} className={styles.title}>
          <span className={styles.titleLine}>Lost in pixels</span>
          <span className={styles.titleLine}>
            at <span className={styles.mutedTime}>0:0</span>4.04
          </span>
        </h1>

        <div className={styles.description}>
          <p id={descriptionIdentifier} className={styles.message}>
            This page is missing, but my work isn’t.
            <br className={styles.mobileBreak} /> Explore the websites and experiences I build.
          </p>
          <div className={styles.actions}>
            <ArrowLink
              className={styles.homeLink}
              to={routePaths.home}
              arrowPosition="end"
            >
              Back home
            </ArrowLink>
            <ArrowLink
              className={styles.projectsLink}
              to={routePaths.projects}
              arrowPosition="end"
            >
              View my work
            </ArrowLink>
          </div>
        </div>
      </Container>
      <NotFoundTimeline />
    </Section>
  )
}



