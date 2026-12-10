import { useContext, useRef } from "react";
import { DeferredResourcesContext } from "../../../../features/resourceLoading/DeferredResourcesContext";
import { Section } from "../../../../components/ui/Section/index";
import { PosterScene } from "../../../../features/posterScene/PosterScene";
import type { PosterScenePlayback } from "../../../../features/posterScene/posterScenePlayback";

import { useHeroAnimation } from "./hooks/useHeroAnimation";
import styles from "./Hero.module.scss";

export function Hero() {
  const heroReference = useRef<HTMLElement>(null);
  const scenePlaybackReference = useRef<PosterScenePlayback>(null);
  const isPageReady = useContext(DeferredResourcesContext);

  useHeroAnimation(heroReference, isPageReady, scenePlaybackReference);

  return (
    <Section ref={heroReference} className={styles.hero} aria-label="Creative portfolio">
      <PosterScene isPageReady={isPageReady} playbackReference={scenePlaybackReference} />
    </Section>
  );
}
