import type { gsap } from "../../lib/animation";

interface ViewportRevealOptions {
  trigger: HTMLElement;
  timeline: ReturnType<typeof gsap.timeline>;
  onReset?: () => void;
}

export function observeViewportReveal({ trigger, timeline, onReset }: ViewportRevealOptions): () => void {
  let hasStarted = false;
  let isDisposed = false;

  const observer = new IntersectionObserver((entries) => {
    if (isDisposed) {
      return;
    }

    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        hasStarted = true;
        timeline.play();
        return;
      }

      // Replay only after scrolling up until the element is below the viewport.
      const viewportBottom = entry.rootBounds?.bottom ?? window.innerHeight;

      if (entry.boundingClientRect.top >= viewportBottom && hasStarted) {
        hasStarted = false;
        timeline.pause(0);
        onReset?.();
      }
    });
  });
  observer.observe(trigger);

  return () => {
    isDisposed = true;
    observer.disconnect();
    timeline.revert();
  };
}
