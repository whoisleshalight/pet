export const timelineFrameCount = 10;
export const timelineLeadingFrameCount = 9;
export const timelineRestingTime = 4.04;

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

export function formatTimelineTime(displacement: number, restingTime = timelineRestingTime): string {
  const currentSeconds = wrap(restingTime + displacement, timelineFrameCount);
  const hundredths = Math.round(currentSeconds * 100);
  const seconds = Math.floor(hundredths / 100);
  const fraction = hundredths % 100;

  return `0:${String(seconds).padStart(2, "0")}.${String(fraction).padStart(2, "0")}`;
}
