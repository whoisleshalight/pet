import type { RefObject } from "react";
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
          const buttons = actions.querySelectorAll<HTMLAnchorElement>("[data-contact-action]");
          const buttonContents = actions.querySelectorAll<HTMLElement>("[data-contact-action-content]");
          const buttonStagger = 0.16;
          const actionsReveal = gsap.timeline({
            scrollTrigger: {
              trigger: actions,
              start: "top bottom",
              toggleActions: "play none none reset",
            },
          });

          actionsReveal.fromTo(
            buttons,
            {
              x: (buttonIndex: number) => (buttonIndex === 0 ? -24 : 24),
              y: 88,
              scaleX: 0.78,
              scaleY: 1.18,
              rotation: (buttonIndex: number) => (buttonIndex === 0 ? -7 : 7),
              transformOrigin: "50% 100%",
            },
            {
              x: 0,
              y: 0,
              scaleX: 1,
              scaleY: 1,
              rotation: 0,
              duration: 1.1,
              stagger: buttonStagger,
              ease: "elastic.out(1, 0.6)",
              force3D: false,
            },
            0,
          );
          actionsReveal.fromTo(buttons, { opacity: 0 }, { opacity: 1, duration: 0.22, stagger: buttonStagger, ease: "power2.out" }, 0);
          actionsReveal.fromTo(
            buttonContents,
            { x: -10, y: 18, opacity: 0 },
            { x: 0, y: 0, opacity: 1, duration: 0.65, stagger: buttonStagger, ease: "power3.out" },
            0.14,
          );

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
