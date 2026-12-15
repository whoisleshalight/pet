import type { RefObject } from "react";
import { SplitText } from "gsap/SplitText";
import { observeViewportReveal } from "../../../../../components/animations/observeViewportReveal";
import { observeLineReveal } from "../../../../../components/animations/TextReveal/observeLineReveal";
import { observeTitleReveal } from "../../../../../components/animations/TextReveal/observeTitleReveal";
import { gsap, useGSAP } from "../../../../../lib/animation";
import { createProcessChartReveal } from "./createProcessChartReveal";
import styles from "../Process.module.scss";

gsap.registerPlugin(SplitText);

export function useProcessAnimation(sectionReference: RefObject<HTMLElement | null>) {
  useGSAP(
    (_context, contextSafe) => {
      const section = sectionReference.current;

      if (!section || !contextSafe) {
        return;
      }

      let isDisposed = false;
      const mediaQueries = gsap.matchMedia();

      const initializeAnimations = contextSafe(() => {
        if (isDisposed) {
          return;
        }

        mediaQueries.add(
          {
            canAnimate: "(prefers-reduced-motion: no-preference)",
            isMobile: "(max-width: 660px)",
            isTablet: "(min-width: 661px) and (max-width: 1199px)",
          },
          (context) => {
            if (!context.conditions?.canAnimate) {
              return;
            }

            const splits: SplitText[] = [];
            const textRevealCleanups: Array<() => void> = [];
            const timelineElement = section.querySelector<HTMLElement>(`.${styles.timeline}`);

            if (!timelineElement) {
              return;
            }

            const title = section.querySelector<HTMLElement>(`.${styles.title}`);

            if (title) {
              textRevealCleanups.push(
                observeTitleReveal({
                  title,
                  characters: Array.from(title.querySelectorAll<HTMLElement>(`.${styles.titleLetter}`)),
                }),
              );
            }

            const introductionCopy = section.querySelector<HTMLElement>(`.${styles.introductionCopy}`);

            if (introductionCopy) {
              textRevealCleanups.push(observeLineReveal({ element: introductionCopy, context, linesClass: styles.textLine }));
            }

            const stepGroups = gsap.utils.toArray<HTMLElement>(`.${styles.step}`, section);
            let stepColumns = 4;

            if (context.conditions?.isMobile) {
              stepColumns = 1;
            } else if (context.conditions?.isTablet) {
              stepColumns = 2;
            }

            stepGroups.forEach((step, stepIndex) => {
              // Stagger each visible row without delaying cards further down the page.
              const revealDelay = (stepIndex % stepColumns) * 0.12;
              const headings = step.querySelectorAll<HTMLElement>('[data-process-text="heading"]');

              headings.forEach((heading) => {
                if (heading.classList.contains(styles.stepTitle)) {
                  textRevealCleanups.push(
                    observeLineReveal({
                      element: heading,
                      context,
                      linesClass: styles.textLine,
                      trigger: step,
                      delay: revealDelay,
                    }),
                  );
                  return;
                }

                const split = SplitText.create(heading, {
                  type: "words,chars",
                  tag: "span",
                  aria: "none",
                  wordsClass: styles.textWord,
                  charsClass: styles.textCharacter,
                });
                splits.push(split);
                textRevealCleanups.push(observeTitleReveal({ title: heading, characters: split.chars, trigger: step, delay: revealDelay }));
              });

              const description = step.querySelector<HTMLElement>(`.${styles.stepDescription}`);

              if (description) {
                textRevealCleanups.push(
                  observeLineReveal({
                    element: description,
                    context,
                    linesClass: styles.textLine,
                    trigger: step,
                    delay: revealDelay + 0.12,
                  }),
                );
              }

              const rule = step.querySelector<HTMLElement>(`.${styles.stepRule}`);

              if (rule) {
                const stepsReveal = gsap.timeline({ paused: true });
                stepsReveal.fromTo(
                  rule,
                  { scaleX: 0 },
                  {
                    scaleX: 1,
                    duration: 0.55,
                    ease: "power3.inOut",
                  },
                  revealDelay,
                );
                textRevealCleanups.push(observeViewportReveal({ trigger: step, timeline: stepsReveal }));
              }
            });

            textRevealCleanups.push(createProcessChartReveal(timelineElement));

            return () => {
              textRevealCleanups.forEach((revertReveal) => revertReveal());
              splits.forEach((split) => split.revert());
            };
          },
          section,
        );
      });

      // Splitting a fallback font can change line breaks and scroll measurements.
      if (document.fonts.status === "loaded") {
        initializeAnimations();
      } else {
        void document.fonts.ready.then(initializeAnimations);
      }

      return () => {
        isDisposed = true;
        mediaQueries.revert();
      };
    },
    { scope: sectionReference },
  );
}
