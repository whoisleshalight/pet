import { SplitText } from "gsap/SplitText";
import { gsap } from "../../../lib/animation";
import { observeViewportReveal } from "../observeViewportReveal";
import { prepareTransformTargets } from "../prepareTransformTargets";

gsap.registerPlugin(SplitText);

interface LineRevealOptions {
  element: HTMLElement;
  context: gsap.Context;
  linesClass: string;
  trigger?: HTMLElement;
  delay?: number;
}

export function observeLineReveal({ element, context, linesClass, trigger = element, delay = 0 }: LineRevealOptions): () => void {
  let revertReveal: (() => void) | undefined;
  const split = SplitText.create(element, {
    type: "lines",
    tag: "span",
    linesClass,
    mask: "lines",
    aria: "auto",
    autoSplit: true,
    // Keep resize callbacks inside the context that owns this reveal.
    onSplit: (textSplit: SplitText) =>
      context.add(() => {
        revertReveal?.();
        prepareTransformTargets(textSplit.lines);
        const lineReveal = gsap.timeline({ paused: true });
        lineReveal.fromTo(
          textSplit.lines,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.12,
            ease: "power3.out",
            force3D: false,
          },
          delay,
        );
        revertReveal = observeViewportReveal({ trigger, timeline: lineReveal });

        // SplitText preserves playback time when the available width changes.
        return lineReveal;
      }),
  });

  return () => {
    revertReveal?.();
    split.revert();
  };
}
