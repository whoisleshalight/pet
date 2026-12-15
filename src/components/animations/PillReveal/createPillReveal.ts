import { gsap, ScrollTrigger } from "../../../lib/animation";
import { prepareTransformTargets } from "../prepareTransformTargets";

interface PillRevealOptions {
  trigger: HTMLElement;
  elements: HTMLElement[];
  contents?: HTMLElement[];
  stagger?: number;
  intensity?: number;
  ease?: string;
}

export function createPillReveal({
  trigger,
  elements,
  contents = [],
  stagger = 0.16,
  intensity = 1,
  ease = "elastic.out(1, 0.6)",
}: PillRevealOptions): gsap.core.Timeline {
  prepareTransformTargets([...elements, ...contents]);

  // Apply the complete hidden state before connecting the timeline to scroll.
  gsap.set(elements, {
    x: (elementIndex: number) => (elementIndex % 2 === 0 ? -24 : 24) * intensity,
    y: 88 * intensity,
    scaleX: 1 - 0.22 * intensity,
    scaleY: 1 + 0.18 * intensity,
    rotation: (elementIndex: number) => (elementIndex % 2 === 0 ? -7 : 7) * intensity,
    transformOrigin: "50% 100%",
    opacity: 0,
  });

  if (contents.length > 0) {
    gsap.set(contents, { x: -10 * intensity, y: 18 * intensity, opacity: 0 });
  }

  const reveal = gsap.timeline({ paused: true });

  reveal.to(
    elements,
    {
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      duration: 1.1,
      stagger,
      ease,
      force3D: false,
    },
    0,
  );
  reveal.to(elements, { opacity: 1, duration: 0.22, stagger, ease: "power2.out" }, 0);

  if (contents.length > 0) {
    reveal.to(contents, { x: 0, y: 0, opacity: 1, duration: 0.65, stagger, ease: "power3.out" }, 0.14);
  }

  ScrollTrigger.create({
    trigger,
    animation: reveal,
    start: "top bottom",
    toggleActions: "play none none reset",
  });

  return reveal;
}
