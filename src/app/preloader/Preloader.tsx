import { useEffect, useRef, useState } from "react";
import { getInitialPageResources } from "../../features/resourceLoading/initialPageResources";
import styles from "./Preloader.module.scss";

const maximumResourceWaitMs = 15000;

interface PreloaderProps {
  isPageReady: boolean;
  onComplete: () => void;
}

export function Preloader({ isPageReady, onComplete }: PreloaderProps) {
  const preloaderReference = useRef<HTMLDivElement>(null);
  const [percentage, setPercentage] = useState(1);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const body = document.body;
    const wasScrollLocked = body.classList.contains(styles.scrollLocked);
    body.classList.add(styles.scrollLocked);

    return () => {
      if (!wasScrollLocked) {
        body.classList.remove(styles.scrollLocked);
      }
    };
  }, []);

  useEffect(() => {
    if (!isPageReady) {
      return;
    }

    const abortController = new AbortController();
    let resources: Promise<unknown>[] = [];
    let settledResources = 0;

    const finishLoading = () => {
      if (abortController.signal.aborted) {
        return;
      }

      window.clearTimeout(resourceTimeout);
      setPercentage(100);
      setIsLeaving(true);
      abortController.abort();
    };

    // A stalled image or font must not leave the entire site inaccessible.
    const resourceTimeout = window.setTimeout(() => {
      console.warn("Initial resources did not settle in time. Opening the page with available assets.");
      finishLoading();
    }, maximumResourceWaitMs);

    const handleSettledResource = () => {
      if (abortController.signal.aborted) {
        return;
      }

      settledResources += 1;

      if (settledResources === resources.length) {
        finishLoading();
        return;
      }

      const nextPercentage = Math.max(1, Math.min(99, Math.round((settledResources / resources.length) * 100)));
      setPercentage(nextPercentage);
    };

    const frameIdentifier = window.requestAnimationFrame(() => {
      // Viewport image refs must attach their sources before collecting critical resources.
      resources = getInitialPageResources(abortController.signal);

      if (resources.length === 0) {
        finishLoading();
      } else {
        resources.forEach((resource) => {
          // Failed assets settle as well, so their fallbacks can be displayed.
          void resource.then(handleSettledResource, handleSettledResource);
        });
      }
    });

    return () => {
      window.cancelAnimationFrame(frameIdentifier);
      window.clearTimeout(resourceTimeout);
      abortController.abort();
    };
  }, [isPageReady]);

  useEffect(() => {
    const preloader = preloaderReference.current;

    if (!isLeaving || !preloader) {
      return;
    }

    let isDisposed = false;
    const transitions = preloader.getAnimations();

    // Also settles when reduced motion removes the transition or it is cancelled.
    void Promise.allSettled(transitions.map((transition) => transition.finished)).then(() => {
      if (!isDisposed) {
        onComplete();
      }
    });

    return () => {
      isDisposed = true;
    };
  }, [isLeaving, onComplete]);

  return (
    <div ref={preloaderReference} className={styles.preloader} data-leaving={isLeaving || undefined}>
      <div
        className={styles.meter}
        role="progressbar"
        aria-label="Loading page"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <div className={styles.counter} aria-hidden="true">
          <span>{percentage}</span>
          <span>%</span>
        </div>
      </div>
    </div>
  );
}
