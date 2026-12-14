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
  hasPrism?: boolean;
  isOuter?: boolean;
}

// Static fallback assets and effects. The composition is defined in PosterScene.module.scss.
export const posterFallbackItems: PosterFallbackItem[] = [
  {
    id: "upper-architecture",
    source: upwardArchitecture,
  },
  {
    id: "upper-red-objects",
    source: redObjects,
    hasPrism: true,
  },
  {
    id: "upper-blue-fabric",
    source: blueFabric,
  },
  {
    id: "left-signal",
    source: signalLights,
  },
  {
    id: "left-paper-flight",
    source: paperTakesFlight,
    hasPrism: true,
  },
  {
    id: "right-paper-flight",
    source: paperTakesFlight,
    hasPrism: true,
  },
  {
    id: "right-modern-essentials",
    source: modernEssentials,
  },
  {
    id: "lower-modern-essentials",
    source: modernEssentials,
    hasPrism: true,
  },
  {
    id: "lower-red-ladder",
    source: redLadder,
  },
  {
    id: "lower-noir-coat",
    source: noirCoat,
    hasPrism: true,
  },
  {
    id: "lower-red-objects",
    source: redObjects,
  },
  {
    id: "bottom-paper-flight",
    source: paperTakesFlight,
  },
  {
    id: "bottom-chair",
    source: chairStudy,
  },
  {
    id: "outer-top-flight",
    source: paperTakesFlight,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-left-ladder",
    source: redLadder,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-right-flight",
    source: paperTakesFlight,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-bottom-chair",
    source: chairStudy,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-bottom-fabric",
    source: blueFabric,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-left-architecture",
    source: upwardArchitecture,
    hasPrism: true,
    isOuter: true,
  },
  {
    id: "outer-top-coat",
    source: noirCoat,
    hasPrism: true,
    isOuter: true,
  },
];
