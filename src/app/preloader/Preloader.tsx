import { useEffect, useLayoutEffect, useRef } from "react";
import type { TransitionEvent } from "react";
import { ScrollSmoother } from "../../lib/animation";
import { getInitialPageResources } from "./initialPageResources";
import styles from "./Preloader.module.scss";

interface PreloaderProps {
  isPageReady: boolean;
  onComplete: () => void;
}

export function Preloader({ isPageReady, onComplete }: PreloaderProps) {
  const preloaderReference = useRef<HTMLDivElement>(null);
  const counterReference = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    document.documentElement.removeAttribute("data-loaded");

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

    const preloader = preloaderReference.current;
    const counter = counterReference.current;
    if (!preloader || !counter) {
      return;
    }

    const abortController = new AbortController();
    const scrollSmoother = ScrollSmoother.get();
    const wasScrollPaused = scrollSmoother?.paused() ?? false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const resources = getInitialPageResources(abortController.signal);
    const totalResources = resources.length + 1;
    let settledResources = 1;

    scrollSmoother?.paused(true);

    const updateProgress = () => {
      const percentage = Math.round((settledResources / totalResources) * 100);
      counter.textContent = String(percentage);
      preloader.setAttribute("aria-valuenow", String(percentage));
    };

    let preparationFrame: number | undefined;
    let revealFrame: number | undefined;

    function revealPage() {
      // Paint the initial CSS state before changing the document attribute.
      preparationFrame = requestAnimationFrame(() => {
        revealFrame = requestAnimationFrame(() => {
          document.documentElement.setAttribute("data-loaded", "");

          // With transitions disabled, transitionend will not fire.
          if (reducedMotion.matches) {
            onComplete();
          }
        });
      });
    }

    updateProgress();

    resources.forEach((resource) => {
      const handleSettledResource = () => {
        if (abortController.signal.aborted) {
          return;
        }

        settledResources += 1;
        updateProgress();

        if (settledResources === totalResources) {
          revealPage();
        }
      };

      void resource.then(handleSettledResource, handleSettledResource);
    });

    return () => {
      abortController.abort();
      scrollSmoother?.paused(wasScrollPaused);

      if (preparationFrame !== undefined) {
        cancelAnimationFrame(preparationFrame);
      }

      if (revealFrame !== undefined) {
        cancelAnimationFrame(revealFrame);
      }
    };
  }, [isPageReady, onComplete]);

  function handleHideComplete(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== "clip-path") {
      return;
    }

    if (document.documentElement.hasAttribute("data-loaded")) {
      onComplete();
    }
  }

  return (
    <div
      ref={preloaderReference}
      className={styles.preloader}
      role="progressbar"
      aria-label="Loading page"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <div className={styles.shade} />
      <div className={styles.panel} onTransitionEnd={handleHideComplete} onTransitionCancel={handleHideComplete}>
        <div className={styles.meter} aria-hidden="true">
          <div className={styles.counter}>
            <span ref={counterReference}>0</span>
            <span>%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
