import { useEffect } from "react";
import type { RefObject } from "react";

export function useDecorativeVideo(videoReference: RefObject<HTMLVideoElement | null>, isPageReady: boolean): void {
  useEffect(() => {
    const video = videoReference.current;

    if (!video || !isPageReady) {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isVisible = false;
    let isDisposed = false;

    const updatePlayback = () => {
      if (!isVisible || reducedMotion.matches || document.hidden) {
        video.pause();
        return;
      }

      void video.play().catch((error: unknown) => {
        if (isDisposed || (error instanceof DOMException && (error.name === "AbortError" || error.name === "NotAllowedError"))) {
          return;
        }

        console.warn("The decorative video could not start.", error);
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      updatePlayback();
    });

    observer.observe(video);
    reducedMotion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);

    return () => {
      isDisposed = true;
      observer.disconnect();
      reducedMotion.removeEventListener("change", updatePlayback);
      document.removeEventListener("visibilitychange", updatePlayback);
      video.pause();
    };
  }, [videoReference, isPageReady]);
}
