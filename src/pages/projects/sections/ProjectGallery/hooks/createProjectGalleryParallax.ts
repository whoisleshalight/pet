import { gsap } from "../../../../../lib/animation";
import styles from "../ProjectGallery.module.scss";

export function createProjectGalleryParallax(container: HTMLElement, horizontalAnimation: gsap.core.Tween): void {
  const heading = container.querySelector<HTMLElement>("[data-projects-heading]");

  if (heading) {
    const headingParallax = gsap.timeline({
      defaults: { duration: 1, ease: "none" },
      scrollTrigger: {
        trigger: heading,
        containerAnimation: horizontalAnimation,
        start: "left right",
        end: "right left",
        scrub: true,
        invalidateOnRefresh: true,
      },
    });

    const getLayerTravel = (speed: number) => container.clientHeight * speed;

    headingParallax
      .fromTo(
        heading.querySelector("[data-projects-title-first]"),
        { x: () => -getLayerTravel(0.15) },
        { x: () => getLayerTravel(0.15) },
        0,
      )
      .fromTo(
        heading.querySelector("[data-projects-title-second]"),
        { x: () => -getLayerTravel(0.06) },
        { x: () => getLayerTravel(0.06) },
        0,
      )
      .fromTo(heading.querySelector("[data-projects-count]"), { x: () => -getLayerTravel(0.225) }, { x: () => getLayerTravel(0.225) }, 0);
  }

  const projectCards = container.querySelectorAll<HTMLElement>("[data-project-card]");

  projectCards.forEach((projectCard) => {
    const media = projectCard.querySelector<HTMLElement>(`.${styles.projectMedia}`);
    const details = projectCard.querySelector<HTMLElement>("[data-project-details]");

    if (media) {
      // The image overscan covers the frame throughout the parallax travel.
      gsap.fromTo(
        media,
        { xPercent: -8 },
        {
          xPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: projectCard,
            containerAnimation: horizontalAnimation,
            start: "left right",
            end: "right left",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }

    if (details) {
      gsap.fromTo(
        details,
        { xPercent: 15 },
        {
          xPercent: -60,
          ease: "none",
          scrollTrigger: {
            trigger: projectCard,
            containerAnimation: horizontalAnimation,
            start: "left right",
            end: "right left",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }
  });
}
