import { useContext, useId, useRef } from 'react'
import { DeferredResourcesContext } from '../../../../app/preloader/DeferredResourcesContext'
import { Container } from '../../../../components/ui/Container'
import { Section } from '../../../../components/ui/Section'
import { PosterScene } from '../../../../features/posterScene/PosterScene'
import type { PosterScenePlayback } from '../../../../features/posterScene/posterScenePlayback'
import { HeroTitle } from './components/HeroTitle/HeroTitle'
import { useHeroAnimation } from './hooks/useHeroAnimation'
import styles from './Hero.module.scss'

export function Hero() {
  const heroReference = useRef<HTMLElement>(null)
  const scenePlaybackReference = useRef<PosterScenePlayback>(null)
  const titleIdentifier = useId()
  const isPageReady = useContext(DeferredResourcesContext)

  useHeroAnimation(heroReference, isPageReady, scenePlaybackReference)

  return (
    <Section
      ref={heroReference}
      className={styles.hero}
      aria-labelledby={titleIdentifier}
    >
      <PosterScene
        isPageReady={isPageReady}
        playbackReference={scenePlaybackReference}
      />
      <Container className={styles.container}>
        <HeroTitle id={titleIdentifier} />
        <div className={styles.description}>
          <p className={styles.introduction} data-hero-copy>
            Premotio turns finished design into polished motion — without sending
            you into a video editor
          </p>
          <p className={styles.instructions} data-hero-copy>
            Drop in your work. Pick a starting point. Take it as far as you want
          </p>
          <p className={styles.note} data-hero-copy>
            No account required
          </p>
        </div>
      </Container>
    </Section>
  )
}
