import { gsap } from "../../../lib/animation";
import { addCharacterReveal } from "./characterReveal";

interface TitleRevealOptions {
  title: HTMLElement;
  characters: Element[];
  timeScale?: number;
  onComplete?: () => void;
  onReset?: () => void;
}

export function observeTitleReveal({ title, characters, timeScale = 1, onComplete, onReset }: TitleRevealOptions): () => void {
  const animatedCharacters = characters.filter((character) => character instanceof HTMLElement);

  if (animatedCharacters.length === 0) {
    return () => undefined;
  }

  let hasStarted = false;
  let isDisposed = false;
  const titleReveal = gsap.timeline({
    paused: true,
    onComplete,
  });
  addCharacterReveal(titleReveal, animatedCharacters, 0);
  titleReveal.timeScale(timeScale);

  const observer = new IntersectionObserver((entries) => {
    if (isDisposed) {
      return;
    }

    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        hasStarted = true;
        titleReveal.play();
        return;
      }

      // Replay only after scrolling up until the title is below the viewport.
      const viewportBottom = entry.rootBounds?.bottom ?? window.innerHeight;
      if (entry.boundingClientRect.top >= viewportBottom && hasStarted) {
        hasStarted = false;
        titleReveal.pause(0);
        onReset?.();
      }
    });
  });
  observer.observe(title);

  return () => {
    isDisposed = true;
    observer.disconnect();
    titleReveal.revert();
  };
}
