import type { RefObject } from "react";
import { gsap, useGSAP } from "../../lib/animation";
import { connectPosterScene } from "./sharedPosterScene";
import type { PosterSceneDirection, PosterScenePlayback } from "./posterScenePlayback";

export function usePosterSceneAnimation(
  hostReference: RefObject<HTMLDivElement | null>,
  isPageReady: boolean,
  playbackReference: RefObject<PosterScenePlayback | null>,
  direction: PosterSceneDirection = "outward",
) {
  useGSAP(
    () => {
      const host = hostReference.current;

      if (!host) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference) and (forced-colors: none)", () => {
        if (!isPageReady) {
          host.setAttribute("data-pending", "");
          return () => host.removeAttribute("data-pending");
        }

        const connection = connectPosterScene(host, direction);
        playbackReference.current = connection;

        return () => {
          if (playbackReference.current === connection) {
            playbackReference.current = null;
          }

          connection.disconnect();
        };
      });

      return () => mediaQueries.revert();
    },
    {
      scope: hostReference,
      dependencies: [isPageReady, direction],
      revertOnUpdate: true,
    },
  );
}
