import type { RefObject } from "react";
import { SplitText } from "gsap/SplitText";
import { observeTitleReveal } from "../../../../../components/animations/TextReveal/observeTitleReveal";
import { gsap, ScrollTrigger, useGSAP } from "../../../../../lib/animation";
import textStyles from "../../../../../components/animations/TextReveal/TextReveal.module.scss";

gsap.registerPlugin(SplitText);

export function usePartnersTitleAnimation(titleReference: RefObject<HTMLHeadingElement | null>) {
  useGSAP(
    (_context, contextSafe) => {
      const title = titleReference.current;

      if (!title || !contextSafe) {
        return;
      }

      let isDisposed = false;
      const mediaQueries = gsap.matchMedia();

      const initializeAnimation = contextSafe(() => {
        if (isDisposed) {
          return;
        }

        mediaQueries.add(
          "(prefers-reduced-motion: no-preference)",
          () => {
            const split = SplitText.create(title, {
              type: "words,chars",
              tag: "span",
              aria: "auto",
              wordsClass: textStyles.word,
              charsClass: textStyles.character,
            });

            const revertReveal = observeTitleReveal({
              title,
              characters: split.chars,
            });

            return () => {
              revertReveal();
              split.revert();
            };
          },
          title,
        );

        ScrollTrigger.refresh();
      });

      if (document.fonts.status === "loaded") {
        initializeAnimation();
      } else {
        void document.fonts.ready.then(initializeAnimation);
      }

      return () => {
        isDisposed = true;
        mediaQueries.revert();
      };
    },
    { scope: titleReference },
  );
}
