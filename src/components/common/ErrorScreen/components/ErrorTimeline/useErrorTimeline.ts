import type { RefObject } from "react";
import { gsap, useGSAP } from "../../../../../lib/animation";
import { formatTimelineCounter, getTimelineDisplacement } from "./timelinePlayback";
import styles from "./ErrorTimeline.module.scss";

export function useErrorTimeline(timelineReference: RefObject<HTMLDivElement | null>, statusCode: 404 | 500) {
  useGSAP(
    () => {
      const timeline = timelineReference.current;
      const track = timeline?.querySelector<HTMLElement>(`.${styles.track}`);
      const counter = timeline?.querySelector<HTMLElement>(`.${styles.timecode}`);

      if (!timeline || !track || !counter) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference)", () => {
        let elapsedSeconds = 0;
        let isIntersecting = false;
        let isPlaying = false;
        let previousCounterValue = String(statusCode);

        const advanceTimeline = (_time: number, deltaMilliseconds: number) => {
          elapsedSeconds += Math.min(deltaMilliseconds, 100) / 1000;

          const displacement = getTimelineDisplacement(elapsedSeconds);
          const counterValue = formatTimelineCounter(displacement, statusCode);

          track.style.setProperty("--played", displacement.toFixed(4));

          if (counterValue !== previousCounterValue) {
            counter.textContent = counterValue;
            previousCounterValue = counterValue;
          }
        };

        const updatePlayback = () => {
          const shouldPlay = isIntersecting && !document.hidden;

          if (shouldPlay === isPlaying) {
            return;
          }

          isPlaying = shouldPlay;

          if (shouldPlay) {
            gsap.ticker.add(advanceTimeline);
          } else {
            gsap.ticker.remove(advanceTimeline);
          }
        };

        const intersectionObserver = new IntersectionObserver((entries) => {
          isIntersecting = entries.some((entry) => entry.isIntersecting);
          updatePlayback();
        });

        intersectionObserver.observe(timeline);
        document.addEventListener("visibilitychange", updatePlayback);

        return () => {
          gsap.ticker.remove(advanceTimeline);
          intersectionObserver.disconnect();
          document.removeEventListener("visibilitychange", updatePlayback);
          track.style.removeProperty("--played");
          counter.textContent = String(statusCode);
        };
      });

      return () => mediaQueries.revert();
    },
    {
      scope: timelineReference,
      dependencies: [statusCode],
      revertOnUpdate: true,
    },
  );
}
