import blueFabric from "./assets/blue-fabric.webp";
import chairStudy from "./assets/chair-study.webp";
import modernEssentials from "./assets/modern-essentials.webp";
import noirCoat from "./assets/noir-coat.webp";
import paperTakesFlight from "./assets/paper-takes-flight.webp";
import redLadder from "./assets/red-ladder.webp";
import redObjects from "./assets/red-objects.webp";
import signalLights from "./assets/signal-lights.webp";
import upwardArchitecture from "./assets/upward-architecture.webp";

export const posterSources = [
  modernEssentials,
  redObjects,
  noirCoat,
  chairStudy,
  signalLights,
  blueFabric,
  paperTakesFlight,
  upwardArchitecture,
  redLadder,
];

interface PosterFallbackItem {
  id: string;
  source: string;
  horizontalPosition: number;
  verticalPosition: number;
  width: number;
  rotation: number;
  tilt?: number;
  turn?: number;
  blur?: number;
  hasPrism?: boolean;
  isOuter?: boolean;
}

// A settled frame of the poster composition. Positions never depend on scroll.
export const posterFallbackItems: PosterFallbackItem[] = [
  {
    id: "upper-architecture",
    source: upwardArchitecture,
    horizontalPosition: 42,
    verticalPosition: 16,
    width: 6.4,
    rotation: -26,
    tilt: 20,
    turn: -14,
  },
  {
    id: "upper-red-objects",
    source: redObjects,
    horizontalPosition: 57.5,
    verticalPosition: 26,
    width: 6.8,
    rotation: 28,
    tilt: -18,
    hasPrism: true,
  },
  {
    id: "upper-blue-fabric",
    source: blueFabric,
    horizontalPosition: 66.8,
    verticalPosition: 27.5,
    width: 5.1,
    rotation: -37,
    turn: 24,
    tilt: 12,
  },
  {
    id: "left-signal",
    source: signalLights,
    horizontalPosition: 28.3,
    verticalPosition: 45.5,
    width: 4.1,
    rotation: 7,
    turn: 18,
    tilt: -12,
  },
  {
    id: "left-paper-flight",
    source: paperTakesFlight,
    horizontalPosition: 40.4,
    verticalPosition: 38.5,
    width: 5.1,
    rotation: 29,
    turn: -17,
    blur: 1.1,
    hasPrism: true,
  },
  {
    id: "right-paper-flight",
    source: paperTakesFlight,
    horizontalPosition: 61.3,
    verticalPosition: 47,
    width: 4.5,
    rotation: -15,
    turn: 48,
    blur: 1.6,
    hasPrism: true,
  },
  {
    id: "right-modern-essentials",
    source: modernEssentials,
    horizontalPosition: 75.2,
    verticalPosition: 50.5,
    width: 5.2,
    rotation: 11,
    tilt: 14,
    turn: -12,
  },
  {
    id: "lower-modern-essentials",
    source: modernEssentials,
    horizontalPosition: 34,
    verticalPosition: 62,
    width: 6.1,
    rotation: -23,
    turn: 19,
    hasPrism: true,
  },
  {
    id: "lower-red-ladder",
    source: redLadder,
    horizontalPosition: 67,
    verticalPosition: 63.5,
    width: 5.8,
    rotation: 22,
    turn: -18,
    tilt: -12,
  },
  {
    id: "lower-noir-coat",
    source: noirCoat,
    horizontalPosition: 55.2,
    verticalPosition: 74,
    width: 6.3,
    rotation: -17,
    turn: -21,
    tilt: 9,
    blur: 0.6,
    hasPrism: true,
  },
  {
    id: "lower-red-objects",
    source: redObjects,
    horizontalPosition: 31.7,
    verticalPosition: 82,
    width: 5.4,
    rotation: -39,
    tilt: 24,
    turn: 14,
  },
  {
    id: "bottom-paper-flight",
    source: paperTakesFlight,
    horizontalPosition: 43,
    verticalPosition: 89.5,
    width: 6.5,
    rotation: 17,
    tilt: 36,
  },
  {
    id: "bottom-chair",
    source: chairStudy,
    horizontalPosition: 63.7,
    verticalPosition: 87.5,
    width: 5.6,
    rotation: 45,
    tilt: 15,
    turn: 22,
  },
  {
    id: "outer-top-flight",
    source: paperTakesFlight,
    horizontalPosition: 50.5,
    verticalPosition: -5,
    width: 7.2,
    rotation: -8,
    blur: 3,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-left-ladder",
    source: redLadder,
    horizontalPosition: 0.5,
    verticalPosition: 13,
    width: 8.5,
    rotation: -48,
    turn: 20,
    blur: 2.5,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-right-flight",
    source: paperTakesFlight,
    horizontalPosition: 97.5,
    verticalPosition: 21,
    width: 9.5,
    rotation: 73,
    tilt: 25,
    blur: 2.5,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-bottom-chair",
    source: chairStudy,
    horizontalPosition: 80.7,
    verticalPosition: 96,
    width: 9.2,
    rotation: -42,
    turn: -14,
    blur: 2,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-bottom-fabric",
    source: blueFabric,
    horizontalPosition: 47,
    verticalPosition: 112,
    width: 8,
    rotation: 15,
    blur: 2.5,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-left-architecture",
    source: upwardArchitecture,
    horizontalPosition: -3,
    verticalPosition: 100,
    width: 9,
    rotation: 35,
    blur: 2,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-top-coat",
    source: noirCoat,
    horizontalPosition: 72,
    verticalPosition: -11,
    width: 8,
    rotation: 37,
    blur: 2.5,
    hasPrism: true,
    isOuter: true,
  },
];
