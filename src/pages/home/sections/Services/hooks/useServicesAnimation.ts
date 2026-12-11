import type { RefObject } from "react";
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
          let revertTitleReveal: (() => void) | undefined;

          if (title) {
            revertTitleReveal = observeTitleReveal({
              title,
              characters: Array.from(title.querySelectorAll<HTMLElement>(`.${styles.titleLetter}`)),
            });
          }

          const descriptions = section.querySelectorAll<HTMLElement>(`.${styles.description}`);
          const descriptionObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add(styles.isDescriptionVisible);
                return;
              }

              const viewportBottom = entry.rootBounds?.bottom ?? window.innerHeight;
              if (entry.boundingClientRect.top >= viewportBottom) {
                entry.target.classList.remove(styles.isDescriptionVisible);
              }
            });
          });

          descriptions.forEach((description) => {
            description.classList.add(styles.descriptionReveal);
            descriptionObserver.observe(description);
          });

          const revertTextReveals = () => {
            revertTitleReveal?.();
            descriptionObserver.disconnect();
            descriptions.forEach((description) => {
              description.classList.remove(styles.descriptionReveal, styles.isDescriptionVisible);
            });
          };

          if (!conditions?.isDesktop) {
            return revertTextReveals;
          }

          const services = gsap.utils.toArray<HTMLElement>(`.${styles.service}`, section);

          services.forEach((service) => {
            const index = service.querySelector<HTMLElement>(`.${styles.indexText}`);
            const capabilities = service.querySelectorAll(`.${styles.capability}`);
            const textReveal = gsap.timeline({
              scrollTrigger: {
                trigger: service,
                start: "top 90%",
                once: true,
              },
            });

            if (index) {
              textReveal.from(index, {
                yPercent: 110,
                duration: 0.8,
                ease: "power3.out",
              });
            }

            gsap.from(capabilities, {
              y: 20,
              opacity: 0,
              duration: 0.6,
              stagger: 0.06,
              ease: "power3.out",
              scrollTrigger: {
                trigger: service.querySelector(`.${styles.capabilities}`),
                start: "top 95%",
                once: true,
              },
            });
          });

          return revertTextReveals;
        },
        section,
      );

      return () => mediaQueries.revert();
    },
    { scope: sectionReference },
  );
}
