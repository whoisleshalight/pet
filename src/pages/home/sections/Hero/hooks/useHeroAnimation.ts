import type { RefObject } from "react";
import { gsap, useGSAP } from "../../../../../lib/animation";
import type { PosterScenePlayback } from "../../../../../features/posterScene/posterScenePlayback";

export function useHeroAnimation(
  heroReference: RefObject<HTMLElement | null>,
  isPageReady: boolean,
  scenePlaybackReference: RefObject<PosterScenePlayback | null>,
) {
  useGSAP(
    () => {
      const hero = heroReference.current;
      const scene = hero?.querySelector<HTMLElement>("[data-hero-scene]");

      if (!hero || !scene || !isPageReady) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          scene,
          { opacity: 1 },
          {
            opacity: 0,
            ease: "none",
            onUpdate: () => {
              if (Number(gsap.getProperty(scene, "opacity")) === 0) {
                scenePlaybackReference.current?.pause();
              } else {
                scenePlaybackReference.current?.resume();
              }
            },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom center",
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (trigger) => {
                if (trigger.progress < 1) {
                  scenePlaybackReference.current?.resume();
                }
              },
            },
          },
        );
      });

      return () => mediaQueries.revert();
    },
    {
      scope: heroReference,
      dependencies: [isPageReady, scenePlaybackReference],
      revertOnUpdate: true,
    },
  );
}
