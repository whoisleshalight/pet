import { gsap } from "../../lib/animation";

export function prepareTransformTargets(elements: Element[]): void {
  // Read all transforms before a tween starts writing styles to individual targets.
  // Otherwise each subsequent target can force another style/layout calculation.
  elements.forEach((element) => {
    gsap.getProperty(element, "x");
  });
}
