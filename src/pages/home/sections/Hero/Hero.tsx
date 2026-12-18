import { useContext, useRef } from "react";
import { InitialLoadingContext } from "../../../../features/resourceLoading/InitialLoadingContext";
import { Section } from "../../../../components/ui/Section/index";
import { PosterScene } from "../../../../features/posterScene/PosterScene";
import type { PosterScenePlayback } from "../../../../features/posterScene/posterScenePlayback";

import { useHeroAnimation } from "./hooks/useHeroAnimation";
import styles from "./Hero.module.scss";

export function Hero() {
  const heroReference = useRef<HTMLElement>(null);
  const scenePlaybackReference = useRef<PosterScenePlayback>(null);
  const isPageReady = !useContext(InitialLoadingContext);

  useHeroAnimation(heroReference, isPageReady);

  return (
    <Section ref={heroReference} className={styles.hero}>
      <PosterScene isPageReady={isPageReady} playbackReference={scenePlaybackReference} />
    </Section>
  );
}
