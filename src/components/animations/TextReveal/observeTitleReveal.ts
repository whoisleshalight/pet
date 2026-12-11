import styles from "./TitleReveal.module.scss";

interface TitleRevealOptions {
  title: HTMLElement;
  characters: Element[];
}

export function observeTitleReveal({ title, characters }: TitleRevealOptions): () => void {
  const animatedCharacters = characters.filter((character) => character instanceof HTMLElement);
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
      if (entry.boundingClientRect.top >= viewportBottom) {
        title.classList.remove(styles.isVisible);
      }
    });
  });
  observer.observe(title);

  return () => {
    observer.disconnect();
    title.classList.remove(styles.titleReveal, styles.isVisible);
    animatedCharacters.forEach((character) => {
      character.classList.remove(styles.revealCharacter);
      character.style.removeProperty("--title-reveal-delay");
    });
  };
}
