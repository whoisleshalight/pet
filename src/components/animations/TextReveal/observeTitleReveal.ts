import { gsap } from "../../../lib/animation";
import { observeViewportReveal } from "../observeViewportReveal";
import { addCharacterReveal } from "./characterReveal";

interface TitleRevealOptions {
  title: HTMLElement;
  characters: Element[];
  trigger?: HTMLElement;
  delay?: number;
  timeScale?: number;
  onComplete?: () => void;
  onReset?: () => void;
}

export function observeTitleReveal({
  title,
  characters,
  trigger = title,
  delay = 0,
  timeScale = 1,
  onComplete,
  onReset,
}: TitleRevealOptions): () => void {
  const animatedCharacters = characters.filter((character) => character instanceof HTMLElement);

  if (animatedCharacters.length === 0) {
    return () => undefined;
  }

  const titleReveal = gsap.timeline({
    paused: true,
    onComplete,
  });
  const restoreCharacters = addCharacterReveal(titleReveal, animatedCharacters, delay);
  titleReveal.timeScale(timeScale);

  const revertReveal = observeViewportReveal({
    trigger,
    timeline: titleReveal,
    onReset,
  });

  return () => {
    revertReveal();
    restoreCharacters();
  };
}
