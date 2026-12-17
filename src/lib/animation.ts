import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Lenis and scroll-driven animations must advance on the same elapsed time.
gsap.ticker.lagSmoothing(0);

export { gsap, useGSAP, ScrollTrigger };
