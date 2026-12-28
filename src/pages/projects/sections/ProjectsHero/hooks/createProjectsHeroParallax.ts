import { gsap } from "../../../../../lib/animation";

export function createProjectsHeroParallax(container: HTMLElement, horizontalAnimation: gsap.core.Tween): void {
  const hero = container.querySelector<HTMLElement>("[data-projects-hero]");
  if (!hero) {
    return;
  }

  const parallax = gsap.timeline({
    defaults: { duration: 1, ease: "none" },
    scrollTrigger: {
      trigger: hero,
      containerAnimation: horizontalAnimation,
      start: "left left",
      end: "right left",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  // Keep the trigger stationary inside the track and move each visual layer independently.
  parallax
    .to(hero.querySelector("[data-projects-lead]"), { x: () => hero.clientWidth * 0.08 }, 0)
    .to(hero.querySelector("[data-projects-together]"), { x: () => hero.clientWidth * 0.16 }, 0)
    .to(hero.querySelector("[data-projects-description]"), { x: () => hero.clientWidth * 0.04 }, 0)
    .to(hero.querySelector("[data-projects-reel]"), { x: () => hero.clientWidth * 0.04 }, 0);
}
