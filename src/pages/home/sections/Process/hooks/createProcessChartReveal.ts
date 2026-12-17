import { observeViewportReveal } from "../../../../../components/animations/observeViewportReveal";
import { gsap } from "../../../../../lib/animation";
import styles from "../Process.module.scss";

const barsRevealDelay = 0.15;
const barsRevealStagger = 0.06;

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
    const text = label ? Array.from(label.querySelectorAll<HTMLElement>(`.${styles.barNumber}, .${styles.barTitle}`)) : [];
    const arrow = bar.querySelector<HTMLElement>(`.${styles.barArrow}`);
    const start = barsRevealDelay + barIndex * barsRevealStagger;

    reveal.fromTo(bar, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, start);

    if (fill) {
      reveal.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power3.out" }, start);
    }

    if (text.length > 0) {
      reveal.fromTo(text, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, start + 0.2);
    }

    if (arrow) {
      reveal.fromTo(arrow, { x: -6, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, start + 0.5);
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
