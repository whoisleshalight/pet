import { gsap } from "../../../lib/animation";
import { prepareTransformTargets } from "../prepareTransformTargets";

export const characterRevealTiming = { duration: 1.4, stagger: 0.025 };

export function getSpringProgress(progress: number): number {
  if (progress <= 0 || progress >= 1) {
    return progress;
  }

  const dampingRatio = 0.5;
  const settlingTime = 0.85;
  const decay = Math.log(100) / settlingTime;
  const angularFrequency = (decay / dampingRatio) * Math.sqrt(1 - dampingRatio ** 2);
  const oscillation = Math.cos(angularFrequency * progress) + (decay / angularFrequency) * Math.sin(angularFrequency * progress);
  const settlingProgress = Math.max(0, (progress - settlingTime) / (1 - settlingTime));
  const settling = settlingProgress ** 3 * (settlingProgress * (6 * settlingProgress - 15) + 10);

  return 1 - Math.exp(-decay * progress) * oscillation * (1 - settling);
}

function getSmoothProgress(progress: number, start: number, end: number): number {
  const normalizedProgress = gsap.utils.clamp(0, 1, (progress - start) / (end - start));

  return normalizedProgress ** 2 * (3 - 2 * normalizedProgress);
}

function getCharacterOpacity(progress: number): number {
  return getSmoothProgress(progress, 0.03, 0.3) * getSmoothProgress(getSpringProgress(progress), 0.2, 0.8);
}

export function addCharacterReveal(timeline: gsap.core.Timeline, characters: Element[], position: number) {
  prepareTransformTargets(characters);

  timeline.fromTo(
    characters,
    {
      yPercent: 50,
      scaleY: 1.4,
    },
    {
      yPercent: 0,
      scaleY: 1,
      ...characterRevealTiming,
      ease: getSpringProgress,
      force3D: false,
    },
    position,
  );

  timeline.fromTo(
    characters,
    { opacity: 0 },
    {
      opacity: 1,
      ...characterRevealTiming,
      ease: getCharacterOpacity,
    },
    position,
  );
}
