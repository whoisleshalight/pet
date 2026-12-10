import type { RefObject } from "react";
import { gsap, useGSAP, ScrollSmoother, ScrollTrigger } from "../../../../lib/animation";

export function useSmoothScroll(
  wrapperReference: RefObject<HTMLDivElement | null>,
  contentReference: RefObject<HTMLElement | null>,
  navigationKey: string,
) {
  useGSAP(
    () => {
      const wrapper = wrapperReference.current;
      const content = contentReference.current;
      if (!wrapper || !content) return;

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add(
        "(min-width: 1025px) and (prefers-reduced-motion: no-preference)",
        () => {
          const scrollSmoother = ScrollSmoother.create({
            wrapper,
            content,
            smooth: 1,
            smoothTouch: 0,
            effects: true,
            onFocusIn: (_scrollSmoother, event: Event) => {
              const focusedElement = event.target;

              if (!(focusedElement instanceof HTMLElement)) {
                return false;
              }

              // Fixed controls outside the content must not move the page on focus.
              // The router also restores main-content focus without scrolling.
              return content.contains(focusedElement) && focusedElement.tagName !== "MAIN";
            },
          });

          return () => scrollSmoother.kill();
        },
        wrapper,
      );

      return () => mediaQueries.revert();
    },
    { scope: wrapperReference },
  );

  useGSAP(
    () => {
      // Update the page height before resetting the new route's scroll position.
      ScrollTrigger.refresh();
    },
    {
      scope: wrapperReference,
      dependencies: [navigationKey],
      revertOnUpdate: true,
    },
  );
}
