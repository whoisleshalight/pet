import { useRef } from "react";
import { posterSources } from "../../../../../features/posterScene/posterItems";
import { formatTimelineTime, timelineFrameCount, timelineLeadingFrameCount } from "./timelinePlayback";
import { useErrorTimeline } from "./useErrorTimeline";
import styles from "./ErrorTimeline.module.scss";

interface ErrorTimelineProps {
  statusCode: 404 | 500;
  restingTime: number;
}

// Start with Signal so the tenth frame is the error frame. The strip
// repeats after ten frames, keeping the loop seamless underneath the playhead.
const timelineFrames = [...posterSources.slice(4), ...posterSources.slice(0, 4), null];
const repeatedFrames = Array.from({ length: timelineLeadingFrameCount * 2 + timelineFrameCount + 1 }, (_unused, frameIndex) => ({
  id: `timeline-frame-${frameIndex}`,
  source: timelineFrames[frameIndex % timelineFrameCount],
}));

export function ErrorTimeline({ statusCode, restingTime }: ErrorTimelineProps) {
  const timelineReference = useRef<HTMLDivElement>(null);

  useErrorTimeline(timelineReference, restingTime);

  return (
    <div ref={timelineReference} className={styles.timeline}>
      <span className={styles.timecode}>{formatTimelineTime(0, restingTime)}</span>
      <span className={styles.playhead} />
      <div className={styles.track}>
        <div className={styles.ruler} />
        <div className={styles.strip}>
          {repeatedFrames.map((frame) => {
            return (
              <span key={frame.id} className={styles.frame}>
                {frame.source ? (
                  <img className={styles.poster} src={frame.source} alt="" decoding="async" draggable={false} />
                ) : (
                  <span className={styles.emptyFrame}>{statusCode}</span>
                )}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
