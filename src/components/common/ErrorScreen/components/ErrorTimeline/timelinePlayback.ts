export const timelineFrameCount = 10;
export const timelineLeadingFrameCount = 9;

const holdDuration = 2;
const smoothingDuration = 1.5;
const travelDuration = timelineFrameCount + smoothingDuration;
const cycleDuration = holdDuration + travelDuration;

function wrap(value: number, length: number): number {
  return ((value % length) + length) % length;
}

function calculateEasedDistance(progress: number): number {
  return smoothingDuration * (progress ** 3 - progress ** 4 / 2);
}

export function getTimelineDisplacement(elapsedSeconds: number): number {
  const cycleTime = wrap(elapsedSeconds, cycleDuration);
  const travelTime = Math.min(Math.max(cycleTime - holdDuration, 0), travelDuration);

  // Integrating a smoothstep velocity keeps both acceleration and deceleration
  // continuous where they meet the constant-speed part of the loop.
  if (travelTime < smoothingDuration) {
    return calculateEasedDistance(travelTime / smoothingDuration);
  }

  if (travelTime > travelDuration - smoothingDuration) {
    const remainingProgress = (travelDuration - travelTime) / smoothingDuration;
    return timelineFrameCount - calculateEasedDistance(remainingProgress);
  }

  return travelTime - smoothingDuration / 2;
}

export function formatTimelineCounter(displacement: number, statusCode: 404 | 500): string {
  const counterRange = 1000;
  // One full strip loop returns the counter to the error code during the hold.
  const counterProgress = Math.round((displacement / timelineFrameCount) * counterRange);
  const counterValue = wrap(statusCode + counterProgress, counterRange);

  return String(counterValue).padStart(3, "0");
}
