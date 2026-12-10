import type { RefObject } from "react";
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

            // Register initial styles in the GSAP context so media changes and
            // StrictMode cleanup also restore styles written by quickSetter.
            gsap.set(track, { x: 0 });
            gsap.set(characters, {
              xPercent: 0,
              yPercent: 0,
              scaleY: 1,
              opacity: 1,
              transformOrigin: revealsFromBottom ? "50% 0%" : "50% 100%",
            });

            const setTrackPosition = gsap.quickSetter(track, "x", "px");
            const letterAnimations = characters.map((character) => {
              return {
                element: character,
                center: 0,
                previousProgress: -1,
                setHorizontalPosition: gsap.quickSetter(character, "xPercent"),
                setVerticalPosition: gsap.quickSetter(character, "yPercent"),
                setVerticalScale: gsap.quickSetter(character, "scaleY"),
                setOpacity: gsap.quickSetter(character, "opacity"),
              };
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

                letter.setHorizontalPosition((1 - settledProgress) * -35);
                letter.setVerticalPosition((1 - settledProgress) * initialVerticalOffset);
                letter.setVerticalScale(1 + (1 - settledProgress) * 0.4);
                letter.setOpacity(Math.min(1, progress / 0.3));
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

            gsap.to(motion, {
              progress: 1,
              duration: 50,
              repeat: -1,
              ease: "none",
              onUpdate: updateTickers,
            });

            const resizeObserver = new ResizeObserver(measureTickers);
            resizeObserver.observe(row);
            resizeObserver.observe(group);
            resizeObservers.push(resizeObserver);
          });

          return () => {
            resizeObservers.forEach((observer) => observer.disconnect());
          };
        },
        tickers,
      );

      return () => mediaQueries.revert();
    },
    { scope: tickersReference },
  );
}
