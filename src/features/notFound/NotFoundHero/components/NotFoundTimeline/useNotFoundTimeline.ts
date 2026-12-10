import type { RefObject } from "react";
import { gsap, useGSAP } from "../../../../../lib/animation";
import { formatTimelineTime, getTimelineDisplacement } from "./timelinePlayback";
import styles from "./NotFoundTimeline.module.scss";

export function useNotFoundTimeline(timelineReference: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const timeline = timelineReference.current;
      const track = timeline?.querySelector<HTMLElement>(`.${styles.track}`);
      const timecode = timeline?.querySelector<HTMLElement>(`.${styles.timecode}`);

      if (!timeline || !track || !timecode) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference)", () => {
        let elapsedSeconds = 0;
        let isIntersecting = false;
        let isPlaying = false;
        let previousLabel = timecode.textContent;

        const advanceTimeline = (_time: number, deltaMilliseconds: number) => {
          elapsedSeconds += Math.min(deltaMilliseconds, 100) / 1000;

          const displacement = getTimelineDisplacement(elapsedSeconds);
          const label = formatTimelineTime(displacement);

          track.style.setProperty("--played", displacement.toFixed(4));

          if (label !== previousLabel) {
            timecode.textContent = label;
            previousLabel = label;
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
          timecode.textContent = "0:04.04";
        };
      });

      return () => mediaQueries.revert();
    },
    { scope: timelineReference },
  );
}
