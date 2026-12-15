import type { RefObject } from "react";
import type { PosterScenePlayback } from "../../../../../features/posterScene/posterScenePlayback";
import { gsap, useGSAP } from "../../../../../lib/animation";

export function useContactAnimation(
  sectionReference: RefObject<HTMLElement | null>,
  playbackReference: RefObject<PosterScenePlayback | null>,
) {
  useGSAP(
    () => {
      const section = sectionReference.current;

      if (!section) {
        return;
      }

      const scene = section.querySelector<HTMLElement>("[data-contact-scene]");
      const track = section.querySelector<HTMLElement>("[data-contact-marquee]");
      const mediaQueries = gsap.matchMedia();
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
          // Move by one of the three copies to keep the wider window filled.
          xPercent: -100 / 3,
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
        mediaQueries.revert();
      };
    },
    { scope: sectionReference },
  );
}
