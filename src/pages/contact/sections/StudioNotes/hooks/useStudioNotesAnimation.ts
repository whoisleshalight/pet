import type { RefObject } from "react";
import { gsap, useGSAP } from "../../../../../lib/animation";
import styles from "../StudioNotes.module.scss";

interface StudioNotesAnimationOptions {
  sectionReference: RefObject<HTMLElement | null>;
}

export function useStudioNotesAnimation({ sectionReference }: StudioNotesAnimationOptions) {
  useGSAP(
    () => {
      const section = sectionReference.current;
      const title = section?.querySelector<HTMLElement>(`.${styles.title}`);

      if (!section || !title) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add(
        "(min-width: 1200px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.from(title, {
            y: 32,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: title,
              start: "top 90%",
              once: true,
            },
          });
        },
        section,
      );

      return () => mediaQueries.revert();
    },
    { scope: sectionReference },
  );
}
