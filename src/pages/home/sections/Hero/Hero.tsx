import { useContext, useId, useRef } from 'react'
import { DeferredResourcesContext } from '../../../../app/preloader/DeferredResourcesContext'
import { Container } from '../../../../components/ui/Container'
import { Section } from '../../../../components/ui/Section'
import { PosterScene } from '../../../../features/posterScene/PosterScene'
import type { PosterScenePlayback } from '../../../../features/posterScene/posterScenePlayback'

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
      <Container>

      </Container>
    </Section>
  )
}
