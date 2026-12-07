import { useRef } from 'react'
import { posterSources } from '../../../../../../features/posterScene/posterItems'
import { timelineFrameCount, timelineLeadingFrameCount } from './timelinePlayback'
import { useNotFoundTimeline } from './useNotFoundTimeline'
import styles from './NotFoundTimeline.module.scss'

// Start with Signal so the tenth frame is the empty 404 frame. The strip
// repeats after ten frames, keeping the loop seamless underneath the playhead.
const timelineFrames = [
  ...posterSources.slice(4),
  ...posterSources.slice(0, 4),
  null,
]
const repeatedFrames = Array.from(
  { length: timelineLeadingFrameCount * 2 + timelineFrameCount + 1 },
  (_unused, frameIndex) => ({
    id: `timeline-frame-${frameIndex}`,
    source: timelineFrames[frameIndex % timelineFrameCount],
  }),
)

export function NotFoundTimeline() {
  const timelineReference = useRef<HTMLDivElement>(null)

  useNotFoundTimeline(timelineReference)

  return (
    <div
      ref={timelineReference}
      className={styles.timeline}
      aria-hidden="true"
    >
      <span className={styles.timecode}>0:04.04</span>
      <span className={styles.playhead} />
      <div className={styles.track}>
        <div className={styles.ruler} />
        <div className={styles.strip}>
          {repeatedFrames.map((frame) => {
            return (
              <span key={frame.id} className={styles.frame}>
                {frame.source ? (
                  <img
                    className={styles.poster}
                    src={frame.source}
                    alt=""
                    width={720}
                    height={1019}
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <span className={styles.emptyFrame}>404</span>
                )}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}
