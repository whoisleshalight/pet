import { useRef } from "react";
import type { RefObject } from "react";
import { gsap, useGSAP } from "../../lib/animation";

export type CookieConsentView = "bar" | "preferences" | "closed";

interface ConsentAnimationController {
  transitionTo: (view: CookieConsentView) => void;
}

interface ContentTransition {
  toView: "bar" | "preferences";
  timeline: gsap.core.Timeline;
}

export function useCookieConsentAnimation(rootReference: RefObject<HTMLDivElement | null>, view: CookieConsentView, isReady: boolean) {
  const controllerReference = useRef<ConsentAnimationController | null>(null);

  useGSAP(
    (_context, contextSafe) => {
      const container = rootReference.current;

      if (!container || !isReady || !contextSafe) {
        return;
      }

      const bar = container.querySelector<HTMLElement>("[data-consent-bar]");
      const panel = container.querySelector<HTMLElement>("[data-consent-panel]");

      if (!bar || !panel) {
        return;
      }

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let currentView: CookieConsentView = "closed";
      let transition: gsap.core.Timeline | null = null;
      let contentTransition: ContentTransition | null = null;

      const updateContentLayout = (nextView: "bar" | "preferences") => {
        container.dataset.consentView = nextView;
        gsap.set(container, { clearProps: "width" });
        gsap.set(bar, {
          display: "flex",
          clearProps: "opacity,transform,position,left,bottom,width",
        });
        gsap.set(panel, {
          display: "none",
          clearProps: "opacity,transform,position,left,bottom,width",
        });

        if (nextView === "preferences") {
          // Keep the banner's natural width when replacing it with the panel.
          const bannerWidth = container.getBoundingClientRect().width;

          gsap.set(container, { width: bannerWidth });
          gsap.set(bar, { display: "none" });
          gsap.set(panel, { display: "block" });
        }
      };

      const finishContentTransition = contextSafe((nextView: "bar" | "preferences") => {
        contentTransition = null;
        gsap.set(container, { clearProps: "height,borderRadius" });
        updateContentLayout(nextView);
      });

      const transitionTo = contextSafe((nextView: CookieConsentView) => {
        if (nextView === currentView) {
          return;
        }

        if (contentTransition && nextView !== "closed") {
          currentView = nextView;

          if (nextView === contentTransition.toView) {
            contentTransition.timeline.play();
          } else {
            contentTransition.timeline.reverse();
          }

          return;
        }

        const previousView = currentView;
        const wasClosed = currentView === "closed";

        if (nextView !== "closed") {
          gsap.set(container, { display: "block" });
        }

        const previousBounds = container.getBoundingClientRect();
        const outgoingContent = previousView === "preferences" ? panel : bar;
        // CSS caps pill radii at half the box size; animate from that visible value.
        const previousRadius = Math.min(
          parseFloat(getComputedStyle(container).borderTopLeftRadius),
          previousBounds.width / 2,
          previousBounds.height / 2,
        );

        transition?.kill();
        contentTransition = null;
        currentView = nextView;

        if (nextView === "closed") {
          const bottomOffset = parseFloat(getComputedStyle(container).bottom);

          transition = gsap.timeline();
          transition.to(container, {
            yPercent: 100,
            y: bottomOffset + 40,
            autoAlpha: 0,
            duration: reducedMotion.matches ? 0 : 0.4,
            ease: "power2.in",
          });
          transition.set(container, { display: "none" });
          return;
        }

        const activeContent = nextView === "preferences" ? panel : bar;
        gsap.set(container, {
          clearProps: "height,borderRadius",
        });
        updateContentLayout(nextView);

        if (reducedMotion.matches) {
          gsap.set(container, { autoAlpha: 1, y: 0, yPercent: 0 });
          return;
        }

        transition = gsap.timeline();

        if (wasClosed) {
          transition.fromTo(
            container,
            {
              autoAlpha: 0,
              y: 40,
              yPercent: 100,
            },
            {
              autoAlpha: 1,
              y: 0,
              yPercent: 0,
              duration: 0.6,
              ease: "power3.out",
            },
          );
          return;
        }

        // Measure the new content in normal flow, then animate the shared container.
        const nextBounds = container.getBoundingClientRect();
        const nextRadius = Math.min(
          parseFloat(getComputedStyle(container).borderTopLeftRadius),
          nextBounds.width / 2,
          nextBounds.height / 2,
        );

        if (previousView === "closed" || previousView === nextView) {
          return;
        }

        gsap.set(outgoingContent, {
          display: previousView === "bar" ? "flex" : "block",
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "100%",
        });
        gsap.set(container, { autoAlpha: 1, y: 0, yPercent: 0 });
        transition.eventCallback("onComplete", () => {
          finishContentTransition(nextView);
        });
        transition.eventCallback("onReverseComplete", () => {
          finishContentTransition(previousView);
        });
        contentTransition = {
          toView: nextView,
          timeline: transition,
        };
        transition.fromTo(
          container,
          {
            height: previousBounds.height,
            borderRadius: previousRadius,
          },
          {
            height: nextBounds.height,
            borderRadius: nextRadius,
            duration: 0.6,
            ease: "power3.inOut",
          },
          0,
        );
        transition.fromTo(
          outgoingContent,
          {
            opacity: 1,
            y: 0,
          },
          {
            opacity: 0,
            y: 12,
            duration: 0.2,
            ease: "power2.in",
          },
          0,
        );
        transition.fromTo(
          activeContent,
          {
            opacity: 0,
            y: 12,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: "power3.out",
          },
          0.2,
        );
      });

      const settleTransition = contextSafe(() => {
        transition?.kill();
        contentTransition = null;
        gsap.set(container, {
          clearProps: "height,borderRadius",
          autoAlpha: currentView === "closed" ? 0 : 1,
          display: currentView === "closed" ? "none" : "block",
          y: 0,
          yPercent: 0,
        });
        gsap.set([bar, panel], { clearProps: "opacity,transform" });

        if (currentView !== "closed") {
          updateContentLayout(currentView);
        }
      });

      window.addEventListener("resize", settleTransition);
      reducedMotion.addEventListener("change", settleTransition);
      controllerReference.current = { transitionTo };

      return () => {
        transition?.kill();
        window.removeEventListener("resize", settleTransition);
        reducedMotion.removeEventListener("change", settleTransition);
        controllerReference.current = null;
        delete container.dataset.consentView;

        for (const element of [container, bar, panel]) {
          element.removeAttribute("style");
        }
      };
    },
    { scope: rootReference, dependencies: [isReady] },
  );

  useGSAP(
    () => {
      controllerReference.current?.transitionTo(view);
    },
    { scope: rootReference, dependencies: [view, isReady] },
  );
}
