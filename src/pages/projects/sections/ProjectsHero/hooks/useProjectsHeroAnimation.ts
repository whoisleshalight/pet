import type { RefObject } from "react";
import { gsap, useGSAP } from "../../../../../lib/animation";
import styles from "../ProjectsHero.module.scss";

export function useProjectsHeroAnimation(sectionReference: RefObject<HTMLElement | null>, isPageReady: boolean) {
  useGSAP(
    () => {
      const section = sectionReference.current;

      if (!section || !isPageReady) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference)", () => {
        const words = Array.from(section.querySelectorAll<HTMLElement>("[data-creative-word]"));
        const wordCycle = gsap.timeline({ repeat: -1 });

        gsap.set(words, { autoAlpha: 0 });

        words.forEach((word) => {
          wordCycle
            .fromTo(word, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" })
            .to(word, { yPercent: -100, autoAlpha: 0, duration: 0.45, ease: "power3.in" }, "+=1.5");
        });

        gsap.from(section.querySelector(`.${styles.introduction}`), {
          y: 32,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
        });

        gsap.from(section.querySelector(`.${styles.reelArtwork}`), {
          y: 160,
          opacity: 0,
          duration: 1.2,
          ease: "power3.out",
        });
      });

      return () => mediaQueries.revert();
    },
    { scope: sectionReference, dependencies: [isPageReady], revertOnUpdate: true },
  );
}
