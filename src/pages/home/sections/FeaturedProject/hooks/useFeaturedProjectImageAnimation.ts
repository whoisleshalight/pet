import type { RefObject } from "react";
import { gsap, useGSAP } from "../../../../../lib/animation";

export function useFeaturedProjectImageAnimation(
  projectCardReference: RefObject<HTMLAnchorElement | null>,
  tickersReference: RefObject<HTMLDivElement | null>,
) {
  useGSAP(
    () => {
      const projectCard = projectCardReference.current;
      const projectContainer = projectCard?.parentElement;
      const tickers = tickersReference.current;

      if (!projectCard || !projectContainer || !tickers) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(min-width: 1200px) and (prefers-reduced-motion: no-preference)", () => {
        const finalScale = 1.15;
        const bottomScaleOverflow = (finalScale - 1) / 2;
        const getFullyVisiblePosition = () => `bottom+=${projectCard.offsetHeight * bottomScaleOverflow} bottom`;

        const entrance = gsap.timeline({
          defaults: { duration: 1, ease: "none" },
          scrollTrigger: {
            // Measure the unscaled container and include the photo's enlarged bottom edge.
            trigger: projectContainer,
            start: "top bottom",
            end: getFullyVisiblePosition,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        entrance.fromTo(
          projectCard,
          { borderRadius: 0, scale: 1 },
          {
            borderRadius: 40,
            scale: finalScale,
          },
          0,
        );

        gsap.fromTo(
          tickers,
          { opacity: 0 },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: tickers,
              start: "top bottom",
              end: "center center",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      return () => mediaQueries.revert();
    },
    { scope: projectCardReference },
  );
}
