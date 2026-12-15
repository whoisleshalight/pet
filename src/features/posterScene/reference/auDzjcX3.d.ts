export type Vector2 = [number, number]
export type Vector3 = [number, number, number]

export interface SceneFrame {
  width: number
  height: number
}

export interface ScenePointer {
  x: number
  y: number
  vx: number
  vy: number
  active: boolean
}

export interface PosterPose {
  readonly n: number
  readonly picture: number
}

export interface PosterCard {
  readonly key: number
  readonly picture: number
  readonly at: Vector3
}

export interface PosterWorld {
  readonly time: number
  step: (delta: number, pointer: ScenePointer) => void
  resize: (frame: SceneFrame) => void
  poses: () => PosterPose[]
}

export interface SceneTexture {
  image: HTMLImageElement
  colorSpace: string
  anisotropy: number
  dispose: () => void
}

export interface ScenePicture {
  texture: SceneTexture
  aspect: number
}

export interface TextureLayers {
  texture: SceneTexture
  layer: Map<number, number>
}

export interface SceneRing {
  R: number
  a: number
}

export interface PosterSortState {
  ranks: Map<number, number>
  shares: Map<string, unknown>
}

export class WebGLRenderer {
  constructor(options: {
    canvas: HTMLCanvasElement
    context: WebGL2RenderingContext
    antialias: boolean
    alpha: boolean
    powerPreference: WebGLPowerPreference
  })

  autoClear: boolean
  capabilities: { getMaxAnisotropy: () => number }
  setClearColor: (color: number, alpha: number) => void
  setPixelRatio: (ratio: number) => void
  setSize: (width: number, height: number, updateStyle: boolean) => void
  setRenderTarget: (target: WebGLRenderTarget | null) => void
  clear: () => void
  render: (scene: object, camera: PerspectiveCamera) => void
  dispose: () => void
}

export class TextureLoader {
  loadAsync: (source: string) => Promise<SceneTexture>
}

export class PerspectiveCamera {
  constructor(fov: number, aspect: number, near: number, far: number)
  position: { set: (x: number, y: number, z: number) => void }
  fov: number
  aspect: number
  updateProjectionMatrix: () => void
}

export class WebGLRenderTarget {
  constructor(width: number, height: number, options: { depthBuffer: boolean })
  width: number
  height: number
  texture: SceneTexture
  dispose: () => void
}

export function createPosterWorld(options: {
  frame: SceneFrame
  aspects: number[]
  count: number
  backward?: boolean
}): PosterWorld

export function createPosterCard(pose: PosterPose, size: number): PosterCard
export function getSceneScale(frame: SceneFrame): number
export function getRingSize(frame: SceneFrame): SceneRing
export function getPointerLensWeight(distance: number, minimumSide: number): number
export function getPosterCorners(card: PosterCard, width: number, height: number): Vector3[]

export function sortPosterCards(
  cards: Array<{
    key: number
    corners: Vector3[]
    seen: Vector2[]
    depth: number
    goal: { corners: Vector3[]; seen: Vector2[]; depth: number }
  }>,
  camera: Vector3,
  previous?: PosterSortState,
  isStill?: boolean,
  viewport?: Vector2[],
): { order: number[]; last: PosterSortState }

export function createTextureLayers(
  pictures: ScenePicture[],
  yieldTask?: () => Promise<void>,
): Promise<TextureLayers | null>

export function createPaperRenderer(
  pictures: ScenePicture[],
  background: Vector3,
  layers: TextureLayers | null,
): {
  scene: object
  update: (
    cards: PosterCard[],
    ring: SceneRing,
    frame: SceneFrame & { zoom: number; shift: Vector2 },
    clipping: { box: number[]; frame: number[] },
    delta: number,
  ) => void
  prepare: (renderer: WebGLRenderer, camera: PerspectiveCamera, target: WebGLRenderTarget) => Promise<void>
  dispose: () => void
}

export function createLensRenderer(): {
  draw: (
    renderer: WebGLRenderer,
    texture: SceneTexture,
    options: SceneFrame & {
      R: number
      a: number
      appear: number
      prism: number
      edges: number
      pixel: number
    },
    wake: SceneTexture | null,
    nose: Vector2,
  ) => void
  dispose: () => void
}

export function createPointerWake(renderer: WebGLRenderer): {
  readonly live: boolean
  readonly nose: Vector2
  readonly texture: SceneTexture
  step: (delta: number, pointer: ScenePointer, frame: SceneFrame) => void
  dispose: () => void
} | null

export const cameraDistance: number
export const cameraClipping: { near: number; far: number }
