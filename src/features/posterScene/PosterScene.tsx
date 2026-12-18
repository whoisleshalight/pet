import { useId, useRef } from "react";
import type { RefObject } from "react";
import { useDeferredResource } from "../resourceLoading/useDeferredResource";
import type { PosterSceneDirection, PosterScenePlayback } from "./posterScenePlayback";
import { posterFallbackItems } from "./posterItems";
import { usePosterSceneAnimation } from "./usePosterSceneAnimation";
import styles from "./PosterScene.module.scss";

interface PosterSceneProps {
  isPageReady: boolean;
  playbackReference: RefObject<PosterScenePlayback | null>;
  direction?: PosterSceneDirection;
}

export function PosterScene({ isPageReady, playbackReference, direction = "outward" }: PosterSceneProps) {
  const prismIdentifier = useId();
  const hostReference = useRef<HTMLDivElement>(null);
  const { canLoad: canLoadPosters, resourceReference } = useDeferredResource(direction === "outward");

  usePosterSceneAnimation(hostReference, isPageReady, playbackReference, direction);

  return (
    <div
      ref={resourceReference}
      className={styles.scene}
      data-poster-scene
      data-hero-scene={direction === "outward" || undefined}
      data-contact-scene={direction === "inward" || undefined}
    >
      <div ref={hostReference} className={styles.canvasHost} />
      <svg className={styles.filterDefinitions} xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id={prismIdentifier} x="-30%" y="-15%" width="160%" height="130%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.5 9" result="softGraphic" />
            <feColorMatrix in="softGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="redChannel" />
            <feOffset in="redChannel" dx="-4" dy="3" result="redShift" />
            <feColorMatrix in="softGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="greenChannel" />
            <feColorMatrix in="softGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blueChannel" />
            <feOffset in="blueChannel" dx="4" dy="-3" result="blueShift" />
            <feBlend in="redShift" in2="greenChannel" mode="screen" result="redGreen" />
            <feBlend in="redGreen" in2="blueShift" mode="screen" />
          </filter>
        </defs>
      </svg>
      {posterFallbackItems.map((poster) => {
        return (
          <div key={poster.id} className={styles.poster} data-poster={poster.id} data-outer={poster.isOuter || undefined}>
            <div className={styles.reveal} data-hero-poster>
              <div className={styles.perspective} data-prism={poster.hasPrism || undefined}>
                <img className={styles.image} src={canLoadPosters ? poster.source : undefined} alt="" decoding="async" draggable={false} />
                {poster.hasPrism && (
                  <img
                    className={styles.prismTrail}
                    style={{ filter: `url(#${prismIdentifier})` }}
                    src={canLoadPosters ? poster.source : undefined}
                    alt=""
                    decoding="async"
                    draggable={false}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
