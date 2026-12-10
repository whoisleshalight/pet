import type { RefObject } from "react";
import { gsap, useGSAP } from "../../../../lib/animation";
import styles from "../Footer.module.scss";

export function useFooterAnimation(footerReference: RefObject<HTMLElement | null>, pathname: string) {
  const animation = useGSAP(
    () => {
      const footer = footerReference.current;

      if (!footer) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add(
        "(min-width: 1025px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const panel = footer.querySelector<HTMLElement>(`.${styles.footerInner}`);

          if (!panel) {
            return;
          }

          const getRevealDistance = () => {
            return Math.min(footer.offsetHeight, window.innerHeight);
          };

          // Compensate for scrolling inside the footer's moving clip. The panel
          // stays visually fixed until the content above has uncovered it.
          gsap.set(footer, { overflow: "clip" });

          gsap.fromTo(
            panel,
            {
              y: () => -getRevealDistance(),
            },
            {
              y: 0,
              ease: "none",
              scrollTrigger: {
                trigger: footer,
                start: "top bottom",
                end: () => `+=${getRevealDistance()}`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        },
        footer,
      );

      return () => mediaQueries.revert();
    },
    {
      scope: footerReference,
      dependencies: [pathname],
      revertOnUpdate: true,
    },
  );

  return { contextSafe: animation.contextSafe };
}
