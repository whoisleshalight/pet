import type { RefObject } from "react";
import { observeViewportReveal } from "../../../../../components/animations/observeViewportReveal";
import { createPillReveal } from "../../../../../components/animations/PillReveal/createPillReveal";
import { observeLineReveal } from "../../../../../components/animations/TextReveal/observeLineReveal";
import { observeTitleReveal } from "../../../../../components/animations/TextReveal/observeTitleReveal";
import { gsap, ScrollTrigger, useGSAP } from "../../../../../lib/animation";
import styles from "../Services.module.scss";

export function useServicesAnimation(sectionReference: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const section = sectionReference.current;
      const introductionColumn = section?.querySelector<HTMLElement>(`.${styles.introductionColumn}`);
      const introduction = introductionColumn?.querySelector<HTMLElement>(`.${styles.introduction}`);

      if (!section || !introductionColumn || !introduction) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add(
        {
          isDesktop: "(min-width: 1025px)",
          canPin: "(min-width: 1025px) and (min-height: 600px)",
          reducedMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const conditions = context.conditions;

          if (conditions?.reducedMotion) {
            return;
          }

          if (conditions?.canPin) {
            // Pinning also works inside the existing ScrollSmoother transform.
            ScrollTrigger.create({
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              pin: introduction,
              pinSpacing: false,
              invalidateOnRefresh: true,
            });
          }

          const title = introduction.querySelector<HTMLElement>(`.${styles.title}`);
          const revealCleanups: Array<() => void> = [];

          if (title) {
            revealCleanups.push(
              observeTitleReveal({
                title,
                characters: Array.from(title.querySelectorAll<HTMLElement>(`.${styles.titleLetter}`)),
              }),
            );
          }

          const services = gsap.utils.toArray<HTMLElement>(`.${styles.service}`, section);

          services.forEach((service) => {
            const description = service.querySelector<HTMLElement>(`.${styles.description}`);
            const capabilitiesList = service.querySelector<HTMLElement>(`.${styles.capabilities}`);

            if (description) {
              revealCleanups.push(
                observeLineReveal({ element: description, context, linesClass: styles.descriptionLine }),
              );
            }

            if (capabilitiesList) {
              createPillReveal({
                trigger: capabilitiesList,
                elements: Array.from(capabilitiesList.querySelectorAll<HTMLElement>(`.${styles.capability}`)),
                stagger: 0.08,
                intensity: 0.55,
                ease: "elastic.out(1, 0.8)",
              });
            }

            if (!conditions?.isDesktop) {
              return;
            }

            const index = service.querySelector<HTMLElement>(`.${styles.indexText}`);
            const indexContainer = service.querySelector<HTMLElement>(`.${styles.serviceIndex}`);

            if (index && indexContainer) {
              const textReveal = gsap.timeline({ paused: true });
              textReveal.from(index, {
                yPercent: 110,
                duration: 0.8,
                ease: "power3.out",
              });
              revealCleanups.push(observeViewportReveal({ trigger: indexContainer, timeline: textReveal }));
            }
          });

          return () => revealCleanups.forEach((cleanup) => cleanup());
        },
        section,
      );

      return () => mediaQueries.revert();
    },
    { scope: sectionReference },
  );
}
