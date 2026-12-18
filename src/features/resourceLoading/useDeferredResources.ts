import { useEffect, useState } from "react";
import { waitForPageEntrance } from "./waitForPageEntrance";

const maximumEntranceWaitMs = 15_000;

export function useDeferredResources(pageKey: string, isLoading: boolean): boolean {
  const [preparedPageKey, setPreparedPageKey] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const abortController = new AbortController();
    let idleCallbackIdentifier: number | undefined;
    let frameIdentifier: number | undefined;

    const allowDeferredResources = () => {
      if (!abortController.signal.aborted) {
        setPreparedPageKey(pageKey);
      }
    };

    // A stalled first-screen resource must not block the rest of the page indefinitely.
    const resourceTimeout = window.setTimeout(() => {
      console.warn("The first screen did not settle in time. Starting background resource loading.");
      allowDeferredResources();
      abortController.abort();
    }, maximumEntranceWaitMs);

    async function prepareDeferredResources() {
      await waitForPageEntrance(abortController.signal);

      if (abortController.signal.aborted) {
        return;
      }

      window.clearTimeout(resourceTimeout);

      if (typeof window.requestIdleCallback === "function") {
        idleCallbackIdentifier = window.requestIdleCallback(allowDeferredResources, { timeout: 1000 });
      } else {
        frameIdentifier = window.requestAnimationFrame(allowDeferredResources);
      }
    }

    void prepareDeferredResources();

    return () => {
      abortController.abort();
      window.clearTimeout(resourceTimeout);

      if (idleCallbackIdentifier !== undefined) {
        window.cancelIdleCallback(idleCallbackIdentifier);
      }

      if (frameIdentifier !== undefined) {
        window.cancelAnimationFrame(frameIdentifier);
      }
    };
  }, [pageKey, isLoading]);

  return !isLoading && preparedPageKey === pageKey;
}
