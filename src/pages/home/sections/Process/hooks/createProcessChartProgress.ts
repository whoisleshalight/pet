import { gsap } from "../../../../../lib/animation";
import styles from "../Process.module.scss";

interface ProcessBarReveal {
  bar: HTMLElement;
  title: HTMLElement;
  arrow: HTMLElement;
  textTimeline: gsap.core.Timeline;
  arrowTimeline: gsap.core.Timeline;
}

function getRangeProgress(position: number, start: number, end: number): number {
  const range = end - start;

  if (range <= 0) {
    return 0;
  }

  return gsap.utils.clamp(0, 1, (position - start) / range);
}

export function createProcessChartProgress(chart: HTMLElement, timeline: gsap.core.Timeline, barReveals: ProcessBarReveal[]) {
  const playhead = chart.querySelector<HTMLElement>(`.${styles.playhead}`);

  if (!playhead || barReveals.length === 0) {
    return;
  }

  const originalPlayheadTransform = playhead.style.transform;
  const progressBars = barReveals.flatMap((reveal) => {
    const { bar } = reveal;
    const fill = bar.querySelector<HTMLElement>(`.${styles.barFill}`);
    const label = bar.querySelector<HTMLElement>(`.${styles.barLabel}`);

    if (!fill || !label) {
      return [];
    }

    return [
      {
        ...reveal,
        bar,
        fill,
        label,
        originalFillTransform: fill.style.transform,
        originalLabelClip: label.style.clipPath,
        start: 0,
        width: 0,
        textStart: 0,
        textEnd: 0,
        arrowStart: 0,
        arrowEnd: 0,
        visibleWidth: 0,
        setScale: gsap.quickSetter(fill, "scaleX"),
        setLabelClip: gsap.quickSetter(label, "clipPath"),
      },
    ];
  });

  // Record these properties in the GSAP context before using the quick setters.
  gsap.set(playhead, { x: 0 });
  gsap.set(
    progressBars.map(({ fill }) => fill),
    { scaleX: 0 },
  );
  gsap.set(
    progressBars.map(({ label }) => label),
    {
      clipPath: "inset(0 100% 0 0)",
    },
  );

  const setPlayheadPosition = gsap.quickSetter(playhead, "x", "px");
  const state = { progress: 0 };
  let chartWidth = 0;

  function measureTracks() {
    const chartBounds = chart.getBoundingClientRect();
    chartWidth = chartBounds.width;

    progressBars.forEach((track) => {
      const trackBounds = track.bar.getBoundingClientRect();
      track.start = trackBounds.left - chartBounds.left;
      track.width = trackBounds.width;
      // Offset measurements ignore the text's animated transforms.
      const titleEnd = track.title.offsetLeft + track.title.offsetWidth;

      track.textStart = titleEnd;
      track.textEnd = track.width;
      track.arrowStart = track.arrow.offsetLeft;
      track.arrowEnd = Math.min(track.width, track.arrow.offsetLeft + track.arrow.offsetWidth + 6);
    });
  }

  function renderLabelProgress(track: (typeof progressBars)[number]) {
    const textProgress = getRangeProgress(track.visibleWidth, track.textStart, track.textEnd);
    const arrowProgress = getRangeProgress(track.visibleWidth, track.arrowStart, track.arrowEnd);

    // Reveal the whole word only after the fill has cleared it, ending with the bar.
    track.textTimeline.progress(textProgress);
    track.arrowTimeline.progress(arrowProgress);
  }

  function renderProgress() {
    const position = state.progress * chartWidth;
    setPlayheadPosition(Math.min(position, Math.max(0, chartWidth - 1)));

    progressBars.forEach((track) => {
      const visibleProgress = getRangeProgress(position, track.start, track.start + track.width);
      track.visibleWidth = visibleProgress * track.width;

      // The playhead, fill and label all use the same animation progress.
      track.setScale(visibleProgress);
      track.setLabelClip(`inset(0 ${(1 - visibleProgress) * 100}% 0 0)`);
      renderLabelProgress(track);
    });
  }

  measureTracks();

  timeline.fromTo(
    state,
    { progress: 0 },
    {
      progress: 1,
      duration: 2.4,
      ease: "none",
      onUpdate: renderProgress,
    },
    0.2,
  );

  return {
    refresh: () => {
      measureTracks();
      renderProgress();
    },
    revert: () => {
      // Quick setters can run while the state tween reverts; restore styles last.
      playhead.style.transform = originalPlayheadTransform;
      progressBars.forEach((track) => {
        track.fill.style.transform = track.originalFillTransform;
        track.label.style.clipPath = track.originalLabelClip;
      });
    },
  };
}
