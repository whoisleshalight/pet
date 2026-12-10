import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../../../../lib/animation";

export function useDocumentMetadataPin(
  articleReference: RefObject<HTMLElement | null>,
  metadataReference: RefObject<HTMLDivElement | null>,
) {
  useGSAP(
    () => {
      const article = articleReference.current;
      const metadata = metadataReference.current;

      if (!article || !metadata) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(min-width: 1200px) and (prefers-reduced-motion: no-preference)", () => {
        // ScrollTrigger keeps the date pinned inside the transformed ScrollSmoother content.
        ScrollTrigger.create({
          trigger: metadata,
          start: "bottom bottom-=40",
          endTrigger: article,
          end: "bottom bottom-=40",
          pin: metadata,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
      });

      return () => mediaQueries.revert();
    },
    { scope: articleReference },
  );
}
