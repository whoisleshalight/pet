/** Give scrolling and animation frames priority over texture preparation. */
export function waitForScenePreparation(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Poster scene preparation was cancelled.", "AbortError"));
      return;
    }

    let cancelPendingTask: (() => void) | undefined;

    const cleanup = () => {
      signal.removeEventListener("abort", handleAbort);

      cancelPendingTask?.();
    };

    function handleAbort() {
      cleanup();
      reject(new DOMException("Poster scene preparation was cancelled.", "AbortError"));
    }

    const resume = () => {
      cleanup();
      resolve();
    };

    signal.addEventListener("abort", handleAbort, { once: true });

    if (typeof window.requestIdleCallback === "function") {
      const idleCallback = window.requestIdleCallback(resume);
      cancelPendingTask = () => window.cancelIdleCallback(idleCallback);
      return;
    }

    // A separate task also yields to the browser where idle callbacks are unavailable.
    const channel = new MessageChannel();
    cancelPendingTask = () => {
      channel.port1.close();
      channel.port2.close();
    };
    channel.port1.onmessage = resume;
    channel.port2.postMessage(null);
  });
}
