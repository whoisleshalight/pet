import type { RefObject } from "react";
import { gsap, useGSAP } from "../../../../lib/animation";
import styles from "../ErrorScreen.module.scss";

export function useErrorScreenAnimation(sectionReference: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const section = sectionReference.current;

      if (!section) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference)", () => {
        const titleLines = section.querySelectorAll(`.${styles.titleLine}`);
        const description = section.querySelector(`.${styles.description}`);

        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from(titleLines, {
            y: 36,
            opacity: 0,
            duration: 0.9,
            stagger: 0.1,
          })
          .from(
            description,
            {
              y: 20,
              opacity: 0,
              duration: 0.7,
            },
            0.25,
          );
      });

      return () => mediaQueries.revert();
    },
    { scope: sectionReference },
  );
}
