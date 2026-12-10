import { useState } from "react";
import type { RefObject } from "react";
import type { PosterScenePlayback } from "../../../../../features/posterScene/posterScenePlayback";
import { gsap, useGSAP } from "../../../../../lib/animation";

export function useContactAnimation(
  sectionReference: RefObject<HTMLElement | null>,
  playbackReference: RefObject<PosterScenePlayback | null>,
) {
  const [isSceneEnabled, setIsSceneEnabled] = useState(false);

  useGSAP(
    () => {
      const section = sectionReference.current;

      if (!section) {
        return;
      }

      const scene = section.querySelector<HTMLElement>("[data-contact-scene]");
      const track = section.querySelector<HTMLElement>("[data-contact-marquee]");
      const mediaQueries = gsap.matchMedia();
      const preloadObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setIsSceneEnabled(true);
            preloadObserver.disconnect();
          }
        },
        { rootMargin: "50% 0px" },
      );
      preloadObserver.observe(section);

      if (scene) {
        gsap.fromTo(
          scene,
          { opacity: 0 },
          {
            opacity: 1,
            ease: "none",
            onUpdate: () => {
              if (Number(gsap.getProperty(scene, "opacity")) === 0) {
                playbackReference.current?.pause();
              } else {
                playbackReference.current?.resume();
              }
            },
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "top top",
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (trigger) => {
                if (trigger.progress > 0) {
                  playbackReference.current?.resume();
                }
              },
            },
          },
        );
      }

      mediaQueries.add("(prefers-reduced-motion: no-preference)", () => {
        if (!track) {
          return;
        }

        const marquee = gsap.to(track, {
          xPercent: -50,
          duration: 3,
          repeat: -1,
          ease: "none",
          paused: true,
        });
        const visibilityObserver = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            marquee.play();
          } else {
            marquee.pause();
          }
        });
        visibilityObserver.observe(section);

        return () => visibilityObserver.disconnect();
      });

      return () => {
        preloadObserver.disconnect();
        mediaQueries.revert();
      };
    },
    { scope: sectionReference },
  );

  return isSceneEnabled;
}
