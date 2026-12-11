import styles from "./DescriptionWords.module.scss";

export function observeDescriptionReveal(descriptions: NodeListOf<HTMLElement>): () => void {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add(styles.isVisible);
        return;
      }

      const viewportBottom = entry.rootBounds?.bottom ?? window.innerHeight;
      if (entry.boundingClientRect.top >= viewportBottom) {
        entry.target.classList.remove(styles.isVisible);
      }
    });
  });

  descriptions.forEach((description) => {
    description.classList.add(styles.descriptionReveal);
    observer.observe(description);
  });

  return () => {
    observer.disconnect();
    descriptions.forEach((description) => {
      description.classList.remove(styles.descriptionReveal, styles.isVisible);
    });
  };
}
