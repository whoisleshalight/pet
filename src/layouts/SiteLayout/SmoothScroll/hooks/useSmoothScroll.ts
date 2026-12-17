import type { RefObject } from "react";
import Lenis from "lenis";
import { gsap, useGSAP, ScrollTrigger } from "../../../../lib/animation";
import { getLenis, setLenis } from "../../../../lib/scroll";

export function useSmoothScroll(
  wrapperReference: RefObject<HTMLDivElement | null>,
  contentReference: RefObject<HTMLElement | null>,
  navigationKey: string,
) {
  useGSAP(
    () => {
      const wrapper = wrapperReference.current;
      const content = contentReference.current;
      if (!wrapper || !content) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add(
        "(min-width: 992px) and (prefers-reduced-motion: no-preference)",
        () => {
          // Keep window as the scroller so fixed elements and ScrollTrigger pins
          // use native document coordinates without a transformed content wrapper.
          const lenis = new Lenis({
            autoRaf: false,
            smoothWheel: true,
            syncTouch: false,
            allowNestedScroll: true,
          });

          const updateScroll = (time: number) => {
            lenis.raf(time * 1000);
          };

          const resizeScroll = () => {
            lenis.resize();
          };

          setLenis(lenis);
          lenis.on("scroll", ScrollTrigger.update);
          ScrollTrigger.addEventListener("refresh", resizeScroll);
          gsap.ticker.add(updateScroll);

          return () => {
            gsap.ticker.remove(updateScroll);
            ScrollTrigger.removeEventListener("refresh", resizeScroll);
            lenis.off("scroll", ScrollTrigger.update);
            setLenis(null);
            lenis.destroy();
          };
        },
        wrapper,
      );

      return () => mediaQueries.revert();
    },
    { scope: wrapperReference },
  );

  useGSAP(
    () => {
      // Measure the new route and any pin spacers before resetting its scroll.
      getLenis()?.resize();
      ScrollTrigger.refresh();
    },
    {
      scope: wrapperReference,
      dependencies: [navigationKey],
      revertOnUpdate: true,
    },
  );
}
