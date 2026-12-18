import { getInitialPageResources } from "./initialPageResources";
import { isInViewport } from "./isInViewport";

function waitForPaint(signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }

    const finish = () => {
      window.cancelAnimationFrame(frameIdentifier);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const frameIdentifier = window.requestAnimationFrame(finish);
    signal.addEventListener("abort", finish, { once: true });
  });
}

export async function waitForPageEntrance(signal: AbortSignal): Promise<void> {
  // Allow viewport sources and attribute-driven transitions to reach a painted frame.
  await waitForPaint(signal);
  await waitForPaint(signal);

  if (signal.aborted) {
    return;
  }

  await Promise.allSettled(getInitialPageResources(signal));
  await waitForPaint(signal);

  if (signal.aborted) {
    return;
  }

  const entranceAnimations = document.getAnimations().filter((animation) => {
    const effect = animation.effect;

    if (!(effect instanceof KeyframeEffect) || effect.getTiming().iterations === Infinity) {
      return false;
    }

    return effect.target instanceof Element && isInViewport(effect.target);
  });

  await Promise.allSettled(entranceAnimations.map((animation) => animation.finished));
}
