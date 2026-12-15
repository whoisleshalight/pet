import { observeViewportReveal } from "../../../../../components/animations/observeViewportReveal";
import { gsap } from "../../../../../lib/animation";
import styles from "../Process.module.scss";

export function createProcessChartReveal(element: HTMLElement): () => void {
  const select = gsap.utils.selector(element);
  const guides = gsap.utils.toArray<HTMLElement>(`.${styles.guide}`, element).filter((guide) => guide.getClientRects().length > 0);
  const ticks = gsap.utils.toArray<HTMLElement>(`.${styles.tick}`, element).filter((tick) => tick.getClientRects().length > 0);
  const bars = gsap.utils.toArray<HTMLElement>(`.${styles.bar}`, element);
  const reveal = gsap.timeline({ paused: true });

  reveal.fromTo(select(`.${styles.timelineRule}`), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power3.out" }, 0);
  reveal.fromTo(guides, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.65, stagger: 0.022, ease: "power3.out" }, 0.04);

  bars.forEach((bar, barIndex) => {
    const fill = bar.querySelector<HTMLElement>(`.${styles.barFill}`);
    const label = bar.querySelector<HTMLElement>(`.${styles.barLabel}`);
    const arrow = bar.querySelector<HTMLElement>(`.${styles.barArrow}`);
    const start = 0.1 + barIndex * 0.13;

    reveal.fromTo(bar, { y: 24 }, { y: 0, duration: 0.85, ease: "back.out(1.3)" }, start);

    if (fill) {
      reveal.fromTo(fill, { scaleX: 0, scaleY: 0.65 }, { scaleX: 1, scaleY: 1, duration: 0.85, ease: "power3.out" }, start);
    }

    if (label) {
      reveal.fromTo(
        label,
        { x: -12, y: 22, opacity: 0 },
        { x: 0, y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
        start + 0.14,
      );
    }

    if (arrow) {
      reveal.fromTo(
        arrow,
        { x: -16, y: 10, rotation: -55, scale: 0.6 },
        { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.7, ease: "back.out(1.8)" },
        start + 0.22,
      );
    }
  });

  ticks.forEach((tick, tickIndex) => {
    const mark = tick.querySelector<HTMLElement>(`.${styles.tickMark}`);
    const label = tick.querySelector<HTMLElement>(`.${styles.tickLabel}`);
    const start = 0.14 + tickIndex * 0.022;

    if (mark) {
      reveal.fromTo(mark, { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: "power3.out" }, start);
    }

    if (label) {
      reveal.fromTo(label, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "back.out(1.3)" }, start + 0.04);
    }
  });

  // The end marker appears independently, so it never holds back the stages.
  reveal.fromTo(
    select(`.${styles.playhead}`),
    { scaleY: 0, opacity: 0 },
    { scaleY: 1, opacity: 0.4, duration: 0.85, ease: "power3.out" },
    0.08,
  );

  return observeViewportReveal({ trigger: element, timeline: reveal });
}
