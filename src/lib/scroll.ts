import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function setLenis(instance: Lenis | null): void {
  lenisInstance = instance;
}

export function scrollToPosition(top: number, smooth = true) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shouldSmooth = smooth && !reduceMotion;

  if (lenisInstance) {
    // Route resets must also work while a page transition has stopped Lenis.
    lenisInstance.scrollTo(top, { immediate: !shouldSmooth, force: true });
    return;
  }

  window.scrollTo({ top, behavior: shouldSmooth ? "smooth" : "instant" });
}

export function scrollToTop() {
  scrollToPosition(0);
}
