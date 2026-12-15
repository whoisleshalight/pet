import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../../../../../lib/animation";

export function useHeroAnimation(heroReference: RefObject<HTMLElement | null>, isPageReady: boolean) {
  useGSAP(
    () => {
      const hero = heroReference.current;
      if (!hero || !isPageReady) {
        return;
      }

      const nextSection = hero.nextElementSibling;

      if (!(nextSection instanceof HTMLElement)) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference)", () => {
        // Release the scene when the next section's bottom reaches the viewport bottom,
        // keeping Services directly below the scene even when the photo is shorter.
        ScrollTrigger.create({
          trigger: hero,
          start: "top top",
          endTrigger: nextSection,
          end: "bottom bottom",
          pin: true,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
      });

      return () => mediaQueries.revert();
    },
    {
      scope: heroReference,
      dependencies: [isPageReady],
      revertOnUpdate: true,
    },
  );
}
