import type { RefObject } from "react";
import { SplitText } from "gsap/SplitText";
import { addCharacterReveal, getSpringProgress } from "../../../../../components/animations/TextReveal/characterReveal";
import { observeDescriptionReveal } from "../../../../../components/animations/TextReveal/observeDescriptionReveal";
import { observeTitleReveal } from "../../../../../components/animations/TextReveal/observeTitleReveal";
import { gsap, ScrollTrigger, useGSAP } from "../../../../../lib/animation";
import { createProcessChartProgress } from "./createProcessChartProgress";
import { createProcessEntranceTimeline } from "./createProcessEntranceTimeline";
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
            const titleRevealCleanups: Array<() => void> = [];
            const select = gsap.utils.selector(section);
            const chart = section.querySelector<HTMLElement>(`.${styles.timelineChart}`);
            const timelineElement = section.querySelector<HTMLElement>(`.${styles.timeline}`);
            const stepsElement = section.querySelector<HTMLElement>(`.${styles.steps}`);

            if (!chart || !timelineElement || !stepsElement) {
              return;
            }

            const title = section.querySelector<HTMLElement>(`.${styles.title}`);

            if (title) {
              titleRevealCleanups.push(
                observeTitleReveal({
                  title,
                  characters: Array.from(title.querySelectorAll<HTMLElement>(`.${styles.titleLetter}`)),
                }),
              );
            }

            const descriptions = section.querySelectorAll<HTMLElement>('[data-process-text="body"]');
            const revertDescriptionReveals = observeDescriptionReveal(descriptions);
            const stepGroups = gsap.utils.toArray<HTMLElement>(`.${styles.step}`, section);
            const stepsReveal = createProcessEntranceTimeline({ trigger: stepsElement });

            stepGroups.forEach((step, stepIndex) => {
              const headings = step.querySelectorAll<HTMLElement>('[data-process-text="heading"]');

              headings.forEach((heading) => {
                const split = SplitText.create(heading, {
                  type: "words,chars",
                  tag: "span",
                  aria: heading.hasAttribute("aria-hidden") ? "none" : "auto",
                  wordsClass: styles.textWord,
                  charsClass: styles.textCharacter,
                });
                splits.push(split);
                titleRevealCleanups.push(observeTitleReveal({ title: heading, characters: split.chars }));
              });

              const rule = step.querySelector<HTMLElement>(`.${styles.stepRule}`);

              if (rule) {
                stepsReveal.fromTo(
                  rule,
                  { scaleX: 0 },
                  {
                    scaleX: 1,
                    duration: 0.55,
                    ease: "power3.inOut",
                  },
                  stepIndex * 0.14,
                );
              }
            });

            const chartReveal = createProcessEntranceTimeline({
              trigger: timelineElement,
            });
            chartReveal.timeScale(1.5);

            const visibleGuides = gsap.utils
              .toArray<HTMLElement>(`.${styles.guide}`, section)
              .filter((guide) => guide.getClientRects().length > 0);
            const visibleTicks = gsap.utils
              .toArray<HTMLElement>(`.${styles.tick}`, section)
              .filter((tick) => tick.getClientRects().length > 0);

            chartReveal.fromTo(
              select(`.${styles.timelineRule}`),
              {
                scaleX: 0,
              },
              {
                scaleX: 1,
                duration: 0.8,
                ease: "power3.inOut",
              },
              0,
            );

            chartReveal.fromTo(
              visibleGuides,
              {
                scaleY: 0,
                opacity: 0,
              },
              {
                scaleY: 1,
                opacity: 1,
                duration: 0.9,
                stagger: 0.045,
                ease: "power3.inOut",
              },
              0.1,
            );

            const bars = gsap.utils.toArray<HTMLElement>(`.${styles.bar}`, section);

            const barReveals = bars.flatMap((bar) => {
              const title = bar.querySelector<HTMLElement>(`.${styles.barTitle}`);
              const number = bar.querySelector<HTMLElement>(`.${styles.barNumber}`);
              const arrow = bar.querySelector<HTMLElement>(`.${styles.barArrow}`);

              if (!title || !number || !arrow) {
                return [];
              }

              const textTimeline = gsap.timeline({ paused: true });
              const arrowTimeline = gsap.timeline({ paused: true });
              const titleSplit = SplitText.create(title, {
                type: "chars",
                tag: "span",
                charsClass: styles.textCharacter,
                aria: "none",
              });
              splits.push(titleSplit);

              addCharacterReveal(textTimeline, titleSplit.chars, 0);

              textTimeline.fromTo(
                number,
                { yPercent: 110, opacity: 0 },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: 0.45,
                  ease: "power3.out",
                },
                0,
              );

              arrowTimeline.fromTo(
                arrow,
                {
                  yPercent: 80,
                  rotation: -45,
                  scale: 0.5,
                  opacity: 0,
                },
                {
                  yPercent: 0,
                  rotation: 0,
                  scale: 1,
                  opacity: 1,
                  duration: 0.55,
                  ease: getSpringProgress,
                },
                0,
              );

              return [{ bar, title, arrow, textTimeline, arrowTimeline }];
            });

            const chartProgress = createProcessChartProgress(chart, chartReveal, barReveals);

            visibleTicks.forEach((tick, tickIndex) => {
              const label = tick.querySelector<HTMLElement>(`.${styles.tickLabel}`);
              const mark = tick.querySelector<HTMLElement>(`.${styles.tickMark}`);

              if (!label || !mark) {
                return;
              }

              const tickSplit = SplitText.create(label, {
                type: "chars",
                tag: "span",
                charsClass: styles.textCharacter,
                aria: "none",
              });
              splits.push(tickSplit);

              const startPosition = 0.15 + tickIndex * 0.025;
              addCharacterReveal(chartReveal, tickSplit.chars, startPosition);
              chartReveal.fromTo(
                mark,
                { scaleY: 0 },
                {
                  scaleY: 1,
                  duration: 0.5,
                  ease: "power3.out",
                },
                startPosition,
              );
            });

            chartReveal.fromTo(
              select(`.${styles.playhead}`),
              { opacity: 0 },
              {
                opacity: 0.4,
                duration: 0.35,
                ease: "power2.out",
              },
              0,
            );

            // Fonts are ready and the chart labels now have their final dimensions.
            ScrollTrigger.refresh();
            let previousWidth = section.clientWidth;
            let previousHeight = section.clientHeight;
            let refreshFrame: number | undefined;
            const resizeObserver = new ResizeObserver(() => {
              const width = section.clientWidth;
              const height = section.clientHeight;

              if (width === previousWidth && height === previousHeight) {
                return;
              }

              previousWidth = width;
              previousHeight = height;

              // Refresh outside ResizeObserver's layout delivery phase.
              if (refreshFrame === undefined) {
                refreshFrame = requestAnimationFrame(() => {
                  refreshFrame = undefined;
                  chartProgress?.refresh();
                  ScrollTrigger.refresh();
                });
              }
            });
            resizeObserver.observe(section);

            return () => {
              resizeObserver.disconnect();
              if (refreshFrame !== undefined) {
                cancelAnimationFrame(refreshFrame);
              }
              chartProgress?.revert();
              revertDescriptionReveals();
              titleRevealCleanups.forEach((revertReveal) => revertReveal());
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
