import type { RefObject } from "react";
import { prepareTransformTargets } from "../../../../../components/animations/prepareTransformTargets";
import { gsap, useGSAP } from "../../../../../lib/animation";

export function useFeaturedProjectTickers(tickersReference: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const tickers = tickersReference.current;

      if (!tickers) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add(
        "(min-width: 661px) and (prefers-reduced-motion: no-preference)",
        () => {
          const rows = tickers.querySelectorAll<HTMLElement>("[data-ticker-direction]");
          const settleLetter = gsap.parseEase("elastic.out(1, 0.6)");
          const resizeObservers: ResizeObserver[] = [];
          const restoreCharacterStyles: Array<() => void> = [];
          const rowPlaybacks = new Map<Element, { tween: gsap.core.Tween; isVisible: boolean }>();
          const viewportObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              const playback = rowPlaybacks.get(entry.target);

              if (playback) {
                playback.isVisible = entry.isIntersecting;
                playback.tween.paused(!playback.isVisible || document.hidden);
              }
            });
          });
          const synchronizeVisibility = () => {
            rowPlaybacks.forEach((playback) => {
              playback.tween.paused(!playback.isVisible || document.hidden);
            });
          };
          document.addEventListener("visibilitychange", synchronizeVisibility);

          rows.forEach((row) => {
            const track = row.querySelector<HTMLElement>("[data-ticker-track]");
            const group = track?.firstElementChild;

            if (!track || !(group instanceof HTMLElement)) {
              return;
            }

            const characters = Array.from(track.querySelectorAll<HTMLElement>("[data-ticker-character]"));
            const movesRight = row.dataset.tickerDirection === "right";
            const revealsFromBottom = row.dataset.tickerRevealFrom === "bottom";
            const initialVerticalOffset = revealsFromBottom ? 50 : -50;
            const motion = { progress: 0 };
            let groupWidth = 0;
            let rowWidth = 0;

            // Only the track uses CSSPlugin. Letter styles are restored explicitly.
            prepareTransformTargets([track]);
            gsap.set(track, { x: 0 });

            const setTrackPosition = gsap.quickSetter(track, "x", "px");
            const letterAnimations = characters.map((character) => {
              return {
                element: character,
                center: 0,
                previousProgress: -1,
                originalTransform: character.style.transform,
                originalOpacity: character.style.opacity,
              };
            });
            restoreCharacterStyles.push(() => {
              letterAnimations.forEach((letter) => {
                letter.element.style.transform = letter.originalTransform;
                letter.element.style.opacity = letter.originalOpacity;
              });
            });

            const updateTickers = () => {
              const trackPosition = movesRight ? groupWidth * (motion.progress - 1) : -groupWidth * motion.progress;

              setTrackPosition(trackPosition);

              // Reveal follows each letter's horizontal travel, independently
              // of page scroll. Duplicated groups keep both loops seamless.
              const revealDistance = Math.max(1, rowWidth * 0.55);

              letterAnimations.forEach((letter) => {
                const letterPosition = letter.center + trackPosition;
                const distanceFromEntry = movesRight ? letterPosition : rowWidth - letterPosition;
                const progress = gsap.utils.clamp(0, 1, distanceFromEntry / revealDistance);

                if (progress === letter.previousProgress) {
                  return;
                }

                letter.previousProgress = progress;
                const settledProgress = settleLetter(progress);

                const remainingProgress = 1 - settledProgress;
                const horizontalOffset = remainingProgress * -35;
                const verticalOffset = remainingProgress * initialVerticalOffset;
                const verticalScale = 1 + remainingProgress * 0.4;

                // Write the combined transform once, rather than rendering it three times.
                letter.element.style.transform = `translate(${horizontalOffset}%, ${verticalOffset}%) scaleY(${verticalScale})`;
                letter.element.style.opacity = String(Math.min(1, progress / 0.3));
              });
            };

            const measureTickers = () => {
              groupWidth = group.offsetWidth;
              rowWidth = row.clientWidth;

              letterAnimations.forEach((letter) => {
                letter.center = letter.element.offsetLeft + letter.element.offsetWidth / 2;
                letter.previousProgress = -1;
              });

              updateTickers();
            };

            measureTickers();

            const motionTween = gsap.to(motion, {
              progress: 1,
              duration: 50,
              repeat: -1,
              ease: "none",
              paused: true,
              onUpdate: updateTickers,
            });
            rowPlaybacks.set(row, { tween: motionTween, isVisible: false });
            viewportObserver.observe(row);

            const resizeObserver = new ResizeObserver(measureTickers);
            resizeObserver.observe(row);
            resizeObserver.observe(group);
            resizeObservers.push(resizeObserver);
          });

          return () => {
            viewportObserver.disconnect();
            document.removeEventListener("visibilitychange", synchronizeVisibility);
            resizeObservers.forEach((observer) => observer.disconnect());
            restoreCharacterStyles.forEach((restoreStyles) => restoreStyles());
            rowPlaybacks.clear();
          };
        },
        tickers,
      );

      return () => mediaQueries.revert();
    },
    { scope: tickersReference },
  );
}
