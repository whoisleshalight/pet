import { gsap } from "../../../lib/animation";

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

function getCharacterOpacity(progress: number, springProgress: number): number {
  return getSmoothProgress(progress, 0.03, 0.3) * getSmoothProgress(springProgress, 0.2, 0.8);
}

export function addCharacterReveal(timeline: gsap.core.Timeline, characters: HTMLElement[], position: number): () => void {
  const states = characters.map((element) => {
    const originalTransform = element.style.transform;
    const originalOpacity = element.style.opacity;
    let progress = 0;

    const renderCharacter = (nextProgress: number) => {
      const springProgress = getSpringProgress(nextProgress);
      const remainingProgress = 1 - springProgress;
      const verticalOffset = remainingProgress * 50;
      const verticalScale = 1 + remainingProgress * 0.4;

      element.style.transform = `translateY(${verticalOffset}%) scaleY(${verticalScale})`;
      element.style.opacity = String(getCharacterOpacity(nextProgress, springProgress));
    };
    renderCharacter(0);

    return {
      element,
      originalTransform,
      originalOpacity,
      get progress() {
        return progress;
      },
      set progress(nextProgress: number) {
        if (nextProgress !== progress) {
          progress = nextProgress;
          // Setters also run when GSAP rewinds with callbacks suppressed.
          renderCharacter(nextProgress);
        }
      },
    };
  });

  // Animate plain numbers: CSSPlugin need not measure every letter at startup.
  timeline.to(
    states,
    {
      progress: 1,
      ...characterRevealTiming,
      ease: "none",
    },
    position,
  );

  return () => {
    states.forEach((state) => {
      state.element.style.transform = state.originalTransform;
      state.element.style.opacity = state.originalOpacity;
    });
  };
}
