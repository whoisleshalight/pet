import { useEffect, useRef, useState } from "react";
import { Spinner } from "../../components/ui/Spinner";
import { getInitialPageResources } from "../../features/resourceLoading/initialPageResources";
import styles from "./Preloader.module.scss";

const maximumResourceWaitMs = 15000;

interface PreloaderProps {
  isPageReady: boolean;
  onComplete: () => void;
}

export function Preloader({ isPageReady, onComplete }: PreloaderProps) {
  const preloaderReference = useRef<HTMLDivElement>(null);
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

    const finishLoading = () => {
      if (abortController.signal.aborted) {
        return;
      }

      window.clearTimeout(resourceTimeout);
      setIsLeaving(true);
      abortController.abort();
    };

    // A stalled image or font must not leave the entire site inaccessible.
    const resourceTimeout = window.setTimeout(() => {
      console.warn("Initial resources did not settle in time. Opening the page with available assets.");
      finishLoading();
    }, maximumResourceWaitMs);

    const frameIdentifier = window.requestAnimationFrame(() => {
      // Viewport image refs must attach their sources before collecting critical resources.
      const resources = getInitialPageResources(abortController.signal);

      // Failed assets settle as well, so their fallbacks can be displayed.
      void Promise.allSettled(resources).then(finishLoading);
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
    // Exclude the spinner's infinite animation when waiting for the overlay fade.
    const transitions = preloader.getAnimations({ subtree: false });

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
      <div className={styles.indicator} role="progressbar" aria-label="Loading page">
        <Spinner size={40} />
      </div>
    </div>
  );
}
