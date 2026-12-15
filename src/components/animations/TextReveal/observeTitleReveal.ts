import styles from "./TitleReveal.module.scss";

interface TitleRevealOptions {
  title: HTMLElement;
  characters: Element[];
  onComplete?: () => void;
  onReset?: () => void;
}

export function observeTitleReveal({ title, characters, onComplete, onReset }: TitleRevealOptions): () => void {
  const animatedCharacters = characters.filter((character) => character instanceof HTMLElement);
  const lastCharacter = animatedCharacters[animatedCharacters.length - 1];

  const handleAnimationEnd = (event: AnimationEvent) => {
    if (event.target === lastCharacter && title.classList.contains(styles.isVisible)) {
      onComplete?.();
    }
  };

  title.addEventListener("animationend", handleAnimationEnd);
  title.classList.add(styles.titleReveal);
  animatedCharacters.forEach((character, characterIndex) => {
    character.classList.add(styles.revealCharacter);
    character.style.setProperty("--title-reveal-delay", `${characterIndex * 25}ms`);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        title.classList.add(styles.isVisible);
        return;
      }

      // Replay only after scrolling up until the title is below the viewport.
      const viewportBottom = entry.rootBounds?.bottom ?? window.innerHeight;
      if (entry.boundingClientRect.top >= viewportBottom && title.classList.contains(styles.isVisible)) {
        title.classList.remove(styles.isVisible);
        onReset?.();
      }
    });
  });
  observer.observe(title);

  return () => {
    observer.disconnect();
    title.removeEventListener("animationend", handleAnimationEnd);
    title.classList.remove(styles.titleReveal, styles.isVisible);
    animatedCharacters.forEach((character) => {
      character.classList.remove(styles.revealCharacter);
      character.style.removeProperty("--title-reveal-delay");
    });
  };
}
