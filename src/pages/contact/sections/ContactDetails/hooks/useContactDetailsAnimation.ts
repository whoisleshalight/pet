import type { RefObject } from "react";
import { gsap, useGSAP } from "../../../../../lib/animation";

export function useContactDetailsAnimation(
  sectionReference: RefObject<HTMLElement | null>,
  imageReference: RefObject<HTMLImageElement | null>,
) {
  useGSAP(
    () => {
      const section = sectionReference.current;
      const image = imageReference.current;

      if (!section || !image) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add(
        "(min-width: 1200px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.fromTo(
            image,
            { yPercent: -7 },
            {
              yPercent: 7,
              ease: "none",
              scrollTrigger: {
                trigger: image.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        },
        section,
      );

      return () => mediaQueries.revert();
    },
    { scope: sectionReference },
  );
}
