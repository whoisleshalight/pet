import { gsap } from "../../lib/animation";
import { createPosterSceneRenderer } from "./createPosterSceneRenderer";
import type { PosterSceneRenderer } from "./createPosterSceneRenderer";
import { posterSources } from "./posterItems";
import type { PosterSceneDirection, PosterScenePlayback } from "./posterScenePlayback";
import styles from "./PosterScene.module.scss";

interface SceneRegistration {
  host: HTMLDivElement;
  direction: PosterSceneDirection;
  elapsed: number;
  isInViewport: boolean;
  isPlaybackRequested: boolean;
}

interface SceneConnection extends PosterScenePlayback {
  disconnect: () => void;
}

interface SharedPosterScene {
  connect: (host: HTMLDivElement, direction: PosterSceneDirection) => SceneConnection;
}

let sharedScene: SharedPosterScene | null = null;

function createSharedPosterScene(onEmpty: () => void): SharedPosterScene {
  const canvas = document.createElement("canvas");
  canvas.className = styles.canvas;
  canvas.setAttribute("aria-hidden", "true");

  const abortController = new AbortController();
  const registrations = new Map<Element, SceneRegistration>();
  let renderer: PosterSceneRenderer | null = null;
  let activeScene: SceneRegistration | null = null;
  let isInitializing = false;
  let hasFailed = false;
  let isContextLost = false;
  let rendererGeneration = 0;
  let isTicking = false;
  let shouldSkipFirstDelta = false;
  let renderedWidth = 0;
  let renderedHeight = 0;
  let isHeaderEntering = document.documentElement.hasAttribute("data-header-entering");

  function stopTicker() {
    gsap.ticker.remove(renderFrame);
    isTicking = false;
    renderer?.setPointer(0, 0, false);
    canvas.setAttribute("data-playback", "paused");
  }

  function resizeRenderer() {
    if (!activeScene || !renderer) {
      return;
    }

    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2);
    renderedWidth = activeScene.host.clientWidth;
    renderedHeight = activeScene.host.clientHeight;
    renderer.resize(renderedWidth, renderedHeight, pixelRatio);
  }

  function renderFrame(_time: number, deltaMilliseconds: number) {
    if (!activeScene || !renderer) {
      return;
    }

    if (shouldSkipFirstDelta) {
      shouldSkipFirstDelta = false;
      return;
    }

    activeScene.elapsed += Math.min(deltaMilliseconds / 1000, 0.1);
    renderer.render(activeScene.elapsed, activeScene.direction);
  }

  async function initializeRenderer() {
    if (renderer || isInitializing || !activeScene || isContextLost || hasFailed || abortController.signal.aborted) {
      return;
    }

    isInitializing = true;
    const generation = rendererGeneration;

    try {
      const createdRenderer = await createPosterSceneRenderer(canvas, posterSources, abortController.signal);

      if (abortController.signal.aborted || generation !== rendererGeneration) {
        createdRenderer.dispose();
        return;
      }

      renderer = createdRenderer;
    } catch (error) {
      if (!abortController.signal.aborted && generation === rendererGeneration) {
        hasFailed = true;
        registrations.forEach(({ host }) => host.removeAttribute("data-pending"));
        console.warn("The poster scene could not start. Showing its static fallback.", error);
      }
    } finally {
      isInitializing = false;
      synchronizePlayback();
    }
  }

  function synchronizePlayback() {
    if (abortController.signal.aborted) {
      return;
    }

    const canPlay = (scene: SceneRegistration) => scene.isInViewport && scene.isPlaybackRequested;
    let nextScene: SceneRegistration | null = null;

    if (!document.hidden && !isHeaderEntering && !isContextLost && !hasFailed) {
      if (activeScene && canPlay(activeScene)) {
        nextScene = activeScene;
      } else {
        nextScene = Array.from(registrations.values()).find(canPlay) ?? null;
      }
    }

    if (nextScene !== activeScene) {
      stopTicker();
      activeScene = nextScene;

      if (activeScene) {
        canvas.removeAttribute("data-ready");
        // React owns the empty host; only this runtime owns and moves its canvas.
        activeScene.host.appendChild(canvas);
        renderedWidth = 0;
        renderedHeight = 0;
      }
    }

    if (!activeScene) {
      stopTicker();
      return;
    }

    if (!renderer) {
      void initializeRenderer();
      return;
    }

    if (isTicking) {
      return;
    }

    resizeRenderer();
    renderer.render(activeScene.elapsed, activeScene.direction);
    canvas.setAttribute("data-ready", "");
    canvas.setAttribute("data-playback", "running");
    shouldSkipFirstDelta = true;
    gsap.ticker.add(renderFrame);
    isTicking = true;
  }

  const viewportObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const registration = registrations.get(entry.target);

      if (registration) {
        registration.isInViewport = entry.isIntersecting;
      }
    });
    synchronizePlayback();
  });

  const resizeObserver = new ResizeObserver(() => {
    if (!activeScene || !renderer || !isTicking) {
      return;
    }

    if (activeScene.host.clientWidth === renderedWidth && activeScene.host.clientHeight === renderedHeight) {
      return;
    }

    resizeRenderer();
    renderer.render(activeScene.elapsed, activeScene.direction);
  });

  const headerEntranceObserver = new MutationObserver(() => {
    isHeaderEntering = document.documentElement.hasAttribute("data-header-entering");
    synchronizePlayback();
  });
  headerEntranceObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-header-entering"] });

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

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    isContextLost = true;
    rendererGeneration += 1;
    stopTicker();
    renderer?.dispose();
    renderer = null;
    canvas.removeAttribute("data-ready");
    registrations.forEach(({ host }) => host.removeAttribute("data-pending"));
    synchronizePlayback();
  };
  const handleContextRestored = () => {
    isContextLost = false;
    hasFailed = false;
    synchronizePlayback();
  };

  canvas.addEventListener("webglcontextlost", handleContextLost);
  canvas.addEventListener("webglcontextrestored", handleContextRestored);
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerdown", handlePointerMove, { passive: true });
  window.addEventListener("pointerup", deactivatePointer, { passive: true });
  window.addEventListener("pointercancel", deactivatePointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", deactivatePointer, { passive: true });
  document.addEventListener("visibilitychange", synchronizePlayback);

  function dispose() {
    abortController.abort();
    stopTicker();
    viewportObserver.disconnect();
    resizeObserver.disconnect();
    headerEntranceObserver.disconnect();
    canvas.removeEventListener("webglcontextlost", handleContextLost);
    canvas.removeEventListener("webglcontextrestored", handleContextRestored);
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerdown", handlePointerMove);
    window.removeEventListener("pointerup", deactivatePointer);
    window.removeEventListener("pointercancel", deactivatePointer);
    document.documentElement.removeEventListener("pointerleave", deactivatePointer);
    document.removeEventListener("visibilitychange", synchronizePlayback);
    renderer?.dispose();
    renderer = null;
    canvas.remove();
    onEmpty();
  }

  return {
    connect(host, direction) {
      const bounds = host.getBoundingClientRect();
      const scene = host.closest<HTMLElement>("[data-poster-scene]");
      const registration: SceneRegistration = {
        host,
        direction,
        elapsed: 0,
        isInViewport: bounds.top < window.innerHeight && bounds.bottom > 0,
        isPlaybackRequested: !scene || Number(gsap.getProperty(scene, "opacity")) > 0,
      };
      registrations.set(host, registration);

      if (!hasFailed) {
        host.setAttribute("data-pending", "");
      }

      viewportObserver.observe(host);
      resizeObserver.observe(host);
      synchronizePlayback();

      let isDisconnected = false;

      return {
        pause() {
          if (!isDisconnected && registration.isPlaybackRequested) {
            registration.isPlaybackRequested = false;
            synchronizePlayback();
          }
        },
        resume() {
          if (!isDisconnected && !registration.isPlaybackRequested) {
            registration.isPlaybackRequested = true;
            synchronizePlayback();
          }
        },
        disconnect() {
          if (isDisconnected) {
            return;
          }

          isDisconnected = true;
          registration.isInViewport = false;
          registrations.delete(host);
          viewportObserver.unobserve(host);
          resizeObserver.unobserve(host);
          host.removeAttribute("data-pending");

          if (registrations.size === 0) {
            dispose();
          } else {
            synchronizePlayback();
          }
        },
      };
    },
  };
}

export function connectPosterScene(host: HTMLDivElement, direction: PosterSceneDirection): SceneConnection {
  if (!sharedScene) {
    sharedScene = createSharedPosterScene(() => {
      sharedScene = null;
    });
  }

  return sharedScene.connect(host, direction);
}
