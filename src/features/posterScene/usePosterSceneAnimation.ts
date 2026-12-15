import type { RefObject } from "react";
import { gsap, useGSAP } from "../../lib/animation";
import { createPosterSceneRenderer } from "./createPosterSceneRenderer";
import type { PosterSceneRenderer } from "./createPosterSceneRenderer";
import { posterSources } from "./posterItems";
import type { PosterSceneDirection, PosterScenePlayback } from "./posterScenePlayback";

export function usePosterSceneAnimation(
  canvasReference: RefObject<HTMLCanvasElement | null>,
  isPageReady: boolean,
  playbackReference: RefObject<PosterScenePlayback | null>,
  direction: PosterSceneDirection = "outward",
) {
  useGSAP(
    () => {
      const canvas = canvasReference.current;

      if (!canvas) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference) and (forced-colors: none)", () => {
        canvas.setAttribute("data-pending", "");

        if (!isPageReady) {
          return () => canvas.removeAttribute("data-pending");
        }

        const abortController = new AbortController();
        let renderer: PosterSceneRenderer | null = null;
        let isInitializing = false;
        let elapsed = 0;
        let isTicking = false;
        const scene = canvas.closest<HTMLElement>("[data-poster-scene]");
        let isPlaybackRequested = !scene || Number(gsap.getProperty(scene, "opacity")) > 0;
        let hasPendingResize = true;
        let renderedWidth = 0;
        let renderedHeight = 0;
        let shouldSkipFirstDelta = false;
        const bounds = canvas.getBoundingClientRect();
        let isInViewport = bounds.top < window.innerHeight && bounds.bottom > 0;

        const resizeRenderer = () => {
          const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
          const pixelRatio = Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2);
          renderedWidth = canvas.clientWidth;
          renderedHeight = canvas.clientHeight;
          renderer?.resize(renderedWidth, renderedHeight, pixelRatio);
          hasPendingResize = false;
        };

        const renderFrame = (_time: number, deltaMilliseconds: number) => {
          if (!renderer || !isPlaybackRequested || !isInViewport || document.hidden) {
            synchronizePlayback();
            return;
          }

          if (shouldSkipFirstDelta) {
            shouldSkipFirstDelta = false;
            return;
          }

          elapsed += Math.min(deltaMilliseconds / 1000, 0.1);
          renderer.render(elapsed);
        };

        function stopTicker() {
          gsap.ticker.remove(renderFrame);
          isTicking = false;
          renderer?.setPointer(0, 0, false);
          canvas?.setAttribute("data-playback", "paused");
        }

        function synchronizePlayback() {
          if (!renderer || !isPlaybackRequested || !isInViewport || document.hidden || abortController.signal.aborted) {
            stopTicker();
            return;
          }

          if (isTicking) {
            return;
          }

          if (hasPendingResize) {
            resizeRenderer();
          }

          // Draw the retained simulation state before opacity reveals the canvas.
          renderer.render(elapsed);
          shouldSkipFirstDelta = true;
          gsap.ticker.add(renderFrame);
          isTicking = true;
          canvas?.setAttribute("data-playback", "running");
        }

        const playback: PosterScenePlayback = {
          pause() {
            isPlaybackRequested = false;
            stopTicker();
          },
          resume() {
            isPlaybackRequested = true;
            synchronizePlayback();
          },
        };
        playbackReference.current = playback;

        const viewportObserver = new IntersectionObserver((entries) => {
          const entry = entries[0];

          if (!entry) {
            return;
          }

          isInViewport = entry.isIntersecting;
          synchronizePlayback();
        });
        viewportObserver.observe(canvas);

        const resizeObserver = new ResizeObserver(() => {
          if (canvas.clientWidth === renderedWidth && canvas.clientHeight === renderedHeight) {
            return;
          }

          hasPendingResize = true;

          if (isTicking) {
            resizeRenderer();
            renderer?.render(elapsed);
          }
        });

        const handlePointerMove = (event: PointerEvent) => {
          if (!isTicking) {
            return;
          }

          const bounds = canvas.getBoundingClientRect();
          const x = event.clientX - bounds.left;
          const y = event.clientY - bounds.top;
          const isInside = x >= 0 && x <= bounds.width && y >= 0 && y <= bounds.height;
          const isActive = isInside && (event.pointerType === "mouse" || event.buttons > 0);
          renderer?.setPointer(x, y, isActive);
        };

        const deactivatePointer = () => renderer?.setPointer(0, 0, false);

        const disposeRenderer = () => {
          stopTicker();
          resizeObserver.disconnect();
          canvas.removeAttribute("data-ready");
          canvas.removeAttribute("data-pending");
          canvas.removeAttribute("data-playback");
          renderer?.dispose();
          renderer = null;
          hasPendingResize = true;
        };

        const initializeRenderer = async () => {
          if (isInitializing || abortController.signal.aborted) {
            return;
          }

          isInitializing = true;

          try {
            const createdRenderer = await createPosterSceneRenderer(canvas, posterSources, abortController.signal, direction);

            if (abortController.signal.aborted) {
              createdRenderer.dispose();
              return;
            }

            renderer = createdRenderer;
            elapsed = 0;

            // Prepare the canvas and compile its first draw before it enters the viewport.
            resizeRenderer();
            renderer.render(elapsed);
            canvas.setAttribute("data-ready", "");
            canvas.removeAttribute("data-pending");
            resizeObserver.observe(canvas);
            synchronizePlayback();
          } catch (error) {
            if (!abortController.signal.aborted) {
              disposeRenderer();
              console.warn("The Hero poster scene could not start. Showing its static fallback.", error);
            }
          } finally {
            isInitializing = false;
          }
        };

        const handleContextLost = (event: Event) => {
          event.preventDefault();
          disposeRenderer();
        };

        const handleContextRestored = () => {
          void initializeRenderer();
        };

        canvas.addEventListener("webglcontextlost", handleContextLost);
        canvas.addEventListener("webglcontextrestored", handleContextRestored);
        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        window.addEventListener("pointerdown", handlePointerMove, { passive: true });
        window.addEventListener("pointerup", deactivatePointer, { passive: true });
        window.addEventListener("pointercancel", deactivatePointer, { passive: true });
        document.documentElement.addEventListener("pointerleave", deactivatePointer, { passive: true });
        document.addEventListener("visibilitychange", synchronizePlayback);
        void initializeRenderer();

        return () => {
          abortController.abort();
          viewportObserver.disconnect();
          if (playbackReference.current === playback) {
            playbackReference.current = null;
          }
          canvas.removeEventListener("webglcontextlost", handleContextLost);
          canvas.removeEventListener("webglcontextrestored", handleContextRestored);
          window.removeEventListener("pointermove", handlePointerMove);
          window.removeEventListener("pointerdown", handlePointerMove);
          window.removeEventListener("pointerup", deactivatePointer);
          window.removeEventListener("pointercancel", deactivatePointer);
          document.documentElement.removeEventListener("pointerleave", deactivatePointer);
          document.removeEventListener("visibilitychange", synchronizePlayback);
          disposeRenderer();
        };
      });

      return () => mediaQueries.revert();
    },
    {
      scope: canvasReference,
      dependencies: [isPageReady, direction],
      revertOnUpdate: true,
    },
  );
}
