import type { PosterSortState, PosterWorld, SceneFrame, ScenePointer, Vector2 } from "./reference/auDzjcX3.js";
import type { PosterSceneDirection } from "./posterScenePlayback";
import { waitForScenePreparation } from "./waitForScenePreparation";

export interface PosterSceneRenderer {
  resize: (width: number, height: number, pixelRatio: number) => void;
  render: (elapsed: number, direction: PosterSceneDirection) => void;
  setPointer: (x: number, y: number, isActive: boolean) => void;
  dispose: () => void;
}

export async function createPosterSceneRenderer(
  canvas: HTMLCanvasElement,
  sources: string[],
  signal: AbortSignal,
): Promise<PosterSceneRenderer> {
  const {
    cameraClipping,
    cameraDistance,
    createLensRenderer,
    createPaperRenderer,
    createPosterCard,
    createPosterWorld,
    createTextureLayers,
    getPointerLensWeight,
    getPosterCorners,
    getRingSize,
    getSceneScale,
    PerspectiveCamera,
    sortPosterCards,
    TextureLoader,
    WebGLRenderer,
    WebGLRenderTarget,
  } = await import("./reference/auDzjcX3.js");

  if (signal.aborted) {
    throw new DOMException("Hero initialization was cancelled.", "AbortError");
  }

  const contextOptions: WebGLContextAttributes & { powerPreference: WebGLPowerPreference } = {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  };
  const context = canvas.getContext("webgl2", contextOptions);

  if (!context) {
    throw new Error("The Hero scene requires WebGL 2.");
  }

  const renderer = new WebGLRenderer({
    canvas,
    context,
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;

  const textureLoader = new TextureLoader();
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loadedTextures = await Promise.allSettled(
    sources.map(async (source) => {
      const texture = await textureLoader.loadAsync(source);
      texture.colorSpace = "";
      texture.anisotropy = anisotropy;

      return {
        texture,
        aspect: texture.image.width / texture.image.height,
      };
    }),
  );
  const pictures = loadedTextures.flatMap((result) => {
    return result.status === "fulfilled" ? [result.value] : [];
  });
  const failedTexture = loadedTextures.find((result) => result.status === "rejected");

  if (signal.aborted || failedTexture) {
    pictures.forEach((picture) => picture.texture.dispose());
    renderer.dispose();

    if (signal.aborted) {
      throw new DOMException("Hero initialization was cancelled.", "AbortError");
    }

    throw new Error("A Hero poster could not be loaded.", { cause: failedTexture });
  }

  let layers: Awaited<ReturnType<typeof createTextureLayers>>;

  try {
    await waitForScenePreparation(signal);
    layers = await createTextureLayers(pictures, () => waitForScenePreparation(signal));
  } catch (error) {
    pictures.forEach((picture) => picture.texture.dispose());
    renderer.dispose();
    throw error;
  }

  if (signal.aborted) {
    layers?.texture.dispose();
    pictures.forEach((picture) => picture.texture.dispose());
    renderer.dispose();
    throw new DOMException("Hero initialization was cancelled.", "AbortError");
  }
  const paperRenderer = createPaperRenderer(pictures, [1, 1, 1], layers);
  const lensRenderer = createLensRenderer();
  const camera = new PerspectiveCamera(50, 1, cameraClipping.near, cameraClipping.far);
  camera.position.set(0, 0, cameraDistance);

  let frame: SceneFrame = { width: Math.max(1, canvas.clientWidth), height: Math.max(1, canvas.clientHeight) };
  interface SimulationState {
    world: PosterWorld;
    previousElapsed: number;
    previousOrder: PosterSortState | undefined;
  }

  // Motion state is inexpensive; textures, shaders and render targets are shared.
  const simulations = new Map<PosterSceneDirection, SimulationState>();
  const pointer: ScenePointer = { x: 0, y: 0, vx: 0, vy: 0, active: false };
  let previousPointer: Vector2 | null = null;
  let activeDirection: PosterSceneDirection | null = null;
  let pixelRatio = 0;
  let target: InstanceType<typeof WebGLRenderTarget> | null = null;
  let isDisposed = false;

  function resize(width: number, height: number, requestedPixelRatio: number) {
    const nextFrame = { width: Math.max(1, width), height: Math.max(1, height) };

    // Respect the device's render-target limits at large desktop resolutions.
    const maximumTextureSize = Number(context?.getParameter(context.MAX_TEXTURE_SIZE));
    const maximumRenderbufferSize = Number(context?.getParameter(context.MAX_RENDERBUFFER_SIZE));
    const maximumSide = Math.min(maximumTextureSize, maximumRenderbufferSize);
    const nextPixelRatio = Math.min(requestedPixelRatio, maximumSide / nextFrame.width, maximumSide / nextFrame.height);

    if (frame.width === nextFrame.width && frame.height === nextFrame.height && pixelRatio === nextPixelRatio) {
      return;
    }

    frame = nextFrame;
    pixelRatio = nextPixelRatio;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(frame.width, frame.height, false);
    camera.fov = (2 * Math.atan(frame.height / 2 / cameraDistance) * 180) / Math.PI;
    camera.aspect = frame.width / frame.height;
    camera.updateProjectionMatrix();
    target?.dispose();
    target = new WebGLRenderTarget(canvas.width, canvas.height, { depthBuffer: true });
    simulations.forEach((simulation) => {
      simulation.world.resize(frame);
      simulation.previousOrder = undefined;
    });
  }

  function render(elapsed: number, direction: PosterSceneDirection) {
    if (!target || isDisposed) {
      return;
    }

    let simulation = simulations.get(direction);

    if (!simulation) {
      simulation = {
        world: createPosterWorld({
          frame,
          aspects: pictures.map((picture) => picture.aspect),
          count: window.innerWidth < 700 ? 12 : 20,
          backward: direction === "inward",
        }),
        previousElapsed: elapsed,
        previousOrder: undefined,
      };
      simulations.set(direction, simulation);
    }

    const isSceneChanged = activeDirection !== direction;

    if (isSceneChanged) {
      activeDirection = direction;
      previousPointer = null;
      pointer.vx = 0;
      pointer.vy = 0;
      pointer.active = false;
    }

    const delta = Math.min(0.1, Math.max(0, elapsed - simulation.previousElapsed));
    simulation.previousElapsed = elapsed;
    const velocityX = previousPointer && delta > 0 ? (pointer.x - previousPointer[0]) / delta : 0;
    const velocityY = previousPointer && delta > 0 ? (pointer.y - previousPointer[1]) / delta : 0;
    pointer.vx += (velocityX - pointer.vx) * 0.35;
    pointer.vy += (velocityY - pointer.vy) * 0.35;
    previousPointer = pointer.active ? [pointer.x, pointer.y] : null;

    // Each section retains its simulation while the shared renderer serves another section.
    const centeredX = pointer.x - frame.width / 2;
    const centeredY = pointer.y - frame.height / 2;
    const pointerWeight = 1 - getPointerLensWeight(Math.hypot(centeredX, centeredY), Math.min(frame.width, frame.height));
    simulation.world.step(delta, {
      ...pointer,
      x: frame.width / 2 + centeredX * pointerWeight,
      y: frame.height / 2 + centeredY * pointerWeight,
      vx: pointer.vx * pointerWeight,
      vy: pointer.vy * pointerWeight,
    });
    const posterSize = 325 * getSceneScale(frame);
    const cards = simulation.world.poses().map((pose) => createPosterCard(pose, posterSize));
    const sortInputs = cards.map((card) => {
      const aspect = pictures[card.picture].aspect;
      const width = aspect >= 1 ? 1 : aspect;
      const height = aspect >= 1 ? 1 / aspect : 1;
      const corners = getPosterCorners(card, width, height);
      const seen = corners.map(([x, y, z]): Vector2 => {
        const distance = Math.max(1, cameraDistance - z);
        return [(cameraDistance * x) / distance, (-cameraDistance * y) / distance];
      });

      const depth = cameraDistance - card.at[2];
      return { key: card.key, corners, seen, depth, goal: { corners, seen, depth } };
    });
    const viewport: Vector2[] = [
      [-frame.width / 2, -frame.height / 2],
      [frame.width / 2, -frame.height / 2],
      [frame.width / 2, frame.height / 2],
      [-frame.width / 2, frame.height / 2],
    ];
    const sortedCards = sortPosterCards(sortInputs, [0, 0, cameraDistance], simulation.previousOrder, false, viewport);
    simulation.previousOrder = sortedCards.last;
    const ring = getRingSize(frame);
    const clipping = [0, 0, target.width, target.height];

    if (isSceneChanged) {
      // Discard bending history from the other world without rebuilding GPU resources.
      paperRenderer.update([], ring, { ...frame, zoom: 1, shift: [0, 0] }, { box: clipping, frame: clipping }, 0);
    }

    paperRenderer.update(
      sortedCards.order.map((index) => cards[index]),
      ring,
      { ...frame, zoom: 1, shift: [0, 0] },
      { box: clipping, frame: clipping },
      delta,
    );
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(paperRenderer.scene, camera);

    // Contact enters through its scroll fade; its first visible frame is already complete.
    const appearance = direction === "inward" ? 1 : 1 - (1 - Math.min(1, elapsed / 1.1)) ** 3;
    lensRenderer.draw(
      renderer,
      target.texture,
      {
        width: target.width,
        height: target.height,
        R: ring.R * pixelRatio,
        a: ring.a * pixelRatio,
        appear: appearance,
        prism: appearance,
        edges: 1,
        pixel: pixelRatio,
      },
      null,
      [0, 0],
    );
  }

  function dispose() {
    if (isDisposed) {
      return;
    }

    isDisposed = true;
    simulations.clear();
    signal.removeEventListener("abort", dispose);
    target?.dispose();
    paperRenderer.dispose();
    lensRenderer.dispose();
    pictures.forEach((picture) => picture.texture.dispose());
    renderer.dispose();
  }

  signal.addEventListener("abort", dispose, { once: true });

  try {
    // Upload the texture array in a separate idle task, before Contact enters the viewport.
    await waitForScenePreparation(signal);
    const maximumPixelRatio = window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2;
    resize(frame.width, frame.height, Math.min(window.devicePixelRatio || 1, maximumPixelRatio));

    if (target) {
      await paperRenderer.prepare(renderer, camera, target);
    }
  } catch (error) {
    dispose();
    throw error;
  }

  return {
    resize,
    render,
    setPointer(x, y, isActive) {
      pointer.x = x;
      pointer.y = y;
      pointer.active = isActive;
    },
    dispose,
  };
}
