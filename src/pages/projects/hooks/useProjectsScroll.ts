import type { RefObject } from "react";
import { fullscreenPageMediaQuery } from "../../../constants/mediaQueries";
import { gsap, ScrollTrigger, useGSAP } from "../../../lib/animation";
import { scrollToPosition } from "../../../lib/scroll";
import { createProjectGalleryParallax } from "../sections/ProjectGallery/hooks/createProjectGalleryParallax";
import { createProjectsHeroParallax } from "../sections/ProjectsHero/hooks/createProjectsHeroParallax";

export function useProjectsScroll(
  viewportReference: RefObject<HTMLDivElement | null>,
  trackReference: RefObject<HTMLDivElement | null>,
  isPageReady: boolean,
) {
  useGSAP(
    () => {
      const viewport = viewportReference.current;
      const track = trackReference.current;

      if (!viewport || !track || !isPageReady) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add(fullscreenPageMediaQuery, () => {
        const getScrollDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        const horizontalAnimation = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: viewport,
            start: "top top",
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 1,
          },
        });

        createProjectsHeroParallax(track, horizontalAnimation);
        createProjectGalleryParallax(track, horizontalAnimation);

        const handleFocusIn = (event: FocusEvent) => {
          const scrollTrigger = horizontalAnimation.scrollTrigger;

          if (!(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible") || !scrollTrigger) {
            return;
          }

          const focusedBounds = event.target.getBoundingClientRect();
          const viewportBounds = viewport.getBoundingClientRect();
          const focusMargin = 40;
          let horizontalOffset: number;

          if (focusedBounds.left < viewportBounds.left + focusMargin) {
            horizontalOffset = focusedBounds.left - viewportBounds.left - focusMargin;
          } else if (focusedBounds.right > viewportBounds.right - focusMargin) {
            horizontalOffset = focusedBounds.right - viewportBounds.right + focusMargin;
          } else {
            return;
          }

          const scrollDistance = getScrollDistance();
          const currentOffset = horizontalAnimation.progress() * scrollDistance;
          const nextOffset = gsap.utils.clamp(0, scrollDistance, currentOffset + horizontalOffset);

          scrollToPosition(scrollTrigger.start + nextOffset, false);
        };

        track.addEventListener("focusin", handleFocusIn);
        ScrollTrigger.refresh();

        let isActive = true;

        if (document.fonts.status !== "loaded") {
          void document.fonts.ready.then(() => {
            if (isActive) {
              ScrollTrigger.refresh();
            }
          });
        }

        return () => {
          isActive = false;
          track.removeEventListener("focusin", handleFocusIn);
        };
      });

      return () => mediaQueries.revert();
    },
    { scope: viewportReference, dependencies: [isPageReady], revertOnUpdate: true },
  );
}
