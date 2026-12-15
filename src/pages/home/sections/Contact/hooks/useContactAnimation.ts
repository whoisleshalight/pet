import type { RefObject } from "react";
import { createPillReveal } from "../../../../../components/animations/PillReveal/createPillReveal";
import { observeTitleReveal } from "../../../../../components/animations/TextReveal/observeTitleReveal";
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
      const textElements = section.querySelectorAll<HTMLElement>("[data-contact-text]");
      const actions = section.querySelector<HTMLElement>("[data-contact-actions]");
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
        const revealCleanups = Array.from(textElements, (text) => {
          return observeTitleReveal({
            title: text,
            characters: Array.from(text.querySelectorAll<HTMLElement>("[data-contact-character]")),
            timeScale: text.dataset.contactText === "description" ? 2 : 1,
          });
        });

        if (actions) {
          const actionsReveal = createPillReveal({
            trigger: actions,
            elements: Array.from(actions.querySelectorAll<HTMLAnchorElement>("[data-contact-action]")),
            contents: Array.from(actions.querySelectorAll<HTMLElement>("[data-contact-action-content]")),
          });

          const revealActionsOnFocus = () => {
            actionsReveal.progress(1).pause();
          };
          actions.addEventListener("focusin", revealActionsOnFocus);
          revealCleanups.push(() => actions.removeEventListener("focusin", revealActionsOnFocus));
        }

        return () => revealCleanups.forEach((cleanup) => cleanup());
      });

      return () => {
        mediaQueries.revert();
      };
    },
    { scope: sectionReference },
  );
}
