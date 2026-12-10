import { useRef } from "react";
import { gsap, ScrollSmoother, useGSAP } from "../../lib/animation";
import { getInitialPageResources } from "./initialPageResources";
import styles from "./Preloader.module.scss";

interface PreloaderProps {
  isPageReady: boolean;
  onReveal: () => void;
  onComplete: () => void;
}

export function Preloader({ isPageReady, onReveal, onComplete }: PreloaderProps) {
  const preloaderReference = useRef<HTMLDivElement>(null);
  const meterReference = useRef<HTMLDivElement>(null);
  const counterReference = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const body = document.body;
    const wasScrollLocked = body.classList.contains(styles.scrollLocked);

    body.classList.add(styles.scrollLocked);

    return () => {
      if (!wasScrollLocked) {
        body.classList.remove(styles.scrollLocked);
      }
    };
  });

  useGSAP(
    (_context, contextSafe) => {
      const preloader = preloaderReference.current;
      const meter = meterReference.current;
      const counter = counterReference.current;

      if (!isPageReady || !preloader || !meter || !counter || !contextSafe) {
        return;
      }

      const abortController = new AbortController();
      const scrollSmoother = ScrollSmoother.get();
      const wasScrollPaused = scrollSmoother?.paused() ?? false;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const progress = { percentage: 1 };
      const resources = getInitialPageResources(abortController.signal);
      let settledResources = 0;
      let hasRevealed = false;

      scrollSmoother?.paused(true);

      const updateCounter = () => {
        const percentage = Math.round(progress.percentage);
        counter.textContent = String(percentage);
        preloader.setAttribute("aria-valuenow", String(percentage));
      };

      const revealPage = contextSafe(() => {
        if (abortController.signal.aborted || hasRevealed) {
          return;
        }

        hasRevealed = true;
        onReveal();

        gsap.to(meter, {
          opacity: 0,
          y: -24,
          duration: reducedMotion.matches ? 0 : 0.55,
          ease: "power3.inOut",
          onComplete,
        });
      });

      const animateProgress = contextSafe((percentage: number) => {
        if (abortController.signal.aborted) {
          return;
        }

        gsap.to(progress, {
          percentage,
          duration: reducedMotion.matches ? 0 : 0.7,
          ease: "power1.out",
          overwrite: true,
          onUpdate: updateCounter,
          onComplete: () => {
            if (percentage === 100) {
              revealPage();
            }
          },
        });
      });

      const handleSettledResource = () => {
        if (abortController.signal.aborted) {
          return;
        }

        settledResources += 1;
        const percentage =
          settledResources === resources.length ? 100 : Math.min(99, Math.round((settledResources / resources.length) * 100));
        animateProgress(percentage);
      };

      updateCounter();

      if (resources.length === 0) {
        animateProgress(100);
      }

      resources.forEach((resource) => {
        // Failed resources also settle so that an unavailable asset cannot block the page.
        void resource.then(handleSettledResource, handleSettledResource);
      });

      return () => {
        abortController.abort();
        scrollSmoother?.paused(wasScrollPaused);
      };
    },
    {
      scope: preloaderReference,
      dependencies: [isPageReady, onReveal, onComplete],
      revertOnUpdate: true,
    },
  );

  return (
    <div
      ref={preloaderReference}
      className={styles.preloader}
      role="progressbar"
      aria-label="Loading page"
      aria-valuemin={1}
      aria-valuemax={100}
      aria-valuenow={1}
    >
      <div ref={meterReference} className={styles.meter} aria-hidden="true">
        <div className={styles.counter}>
          <span ref={counterReference}>1</span>
          <span>%</span>
        </div>
      </div>
    </div>
  );
}
