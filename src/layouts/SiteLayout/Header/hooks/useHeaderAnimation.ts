import { useContext } from "react";
import type { RefObject } from "react";
import { prepareTransformTargets } from "../../../../components/animations/prepareTransformTargets";
import { addCharacterReveal } from "../../../../components/animations/TextReveal/characterReveal";
import { InitialLoadingContext } from "../../../../features/resourceLoading/InitialLoadingContext";
import { gsap, useGSAP } from "../../../../lib/animation";
import brandStyles from "../HeaderBrand.module.scss";
import headerStyles from "../Header.module.scss";
import introductionStyles from "../HeaderIntroduction.module.scss";
import {
  headerAnimationMediaQuery,
  heroBackgroundStartDelay,
  introScrollDistance,
  introScrollSmoothingDuration,
} from "../headerAnimationSettings";

const brandLetterEasings = ["power1.inOut", "power2.inOut", "power3.inOut", "power4.inOut"];

const headerTransitionDuration = 1.5;
const brandRevealStart = 0.5;

type HeaderAnimationOptions = {
  headerReference: RefObject<HTMLElement | null>;
  containerReference: RefObject<HTMLDivElement | null>;
  navigationReference: RefObject<HTMLElement | null>;
  brandTextReference: RefObject<HTMLSpanElement | null>;
  titleReference: RefObject<HTMLDivElement | null>;
  descriptionReference: RefObject<HTMLDivElement | null>;
  isHeaderExpanded: boolean;
};

export function useHeaderAnimation({
  headerReference,
  containerReference,
  navigationReference,
  brandTextReference,
  titleReference,
  descriptionReference,
  isHeaderExpanded,
}: HeaderAnimationOptions) {
  const isLoading = useContext(InitialLoadingContext);

  useGSAP(
    () => {
      const header = headerReference.current;
      const navigation = navigationReference.current;
      const brandText = brandTextReference.current;
      const title = titleReference.current;

      if (!header || !navigation || !brandText) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference)", () => {
        const documentElement = document.documentElement;
        const releaseBackground = () => {
          if (isHeaderExpanded) {
            documentElement.removeAttribute("data-header-entering");
          }
        };

        if (isHeaderExpanded) {
          documentElement.setAttribute("data-header-entering", "");
        }

        const entrance = gsap.timeline({ paused: true, onComplete: releaseBackground });
        const restoreLetterStyles: Array<() => void> = [];
        const navigationItems = Array.from(navigation.querySelectorAll<HTMLElement>(`.${headerStyles.navigationItemReveal}`));
        const descriptionLines = Array.from(header.querySelectorAll<HTMLElement>(`.${introductionStyles.siteHeaderDescriptionReveal}`));
        prepareTransformTargets([...navigationItems, ...descriptionLines]);

        entrance.fromTo(
          navigationItems,
          { opacity: 0, yPercent: 110, scaleY: 1.12 },
          { opacity: 1, yPercent: 0, scaleY: 1, duration: 0.85, stagger: 0.08, ease: "back.out(1.1)" },
          0.32,
        );

        if (isHeaderExpanded && title) {
          const words = gsap.utils.toArray<HTMLElement>(`.${introductionStyles.siteHeaderWord}`, title);

          words.forEach((word, wordIndex) => {
            const letters = Array.from(word.querySelectorAll<HTMLElement>(`.${introductionStyles.siteHeaderLetterReveal}`));

            if (wordIndex > 0) {
              letters.reverse();
            }

            restoreLetterStyles.push(addCharacterReveal(entrance, letters, wordIndex * 0.1));
          });

          entrance.fromTo(
            descriptionLines,
            { opacity: 0, yPercent: 100 },
            { opacity: 1, yPercent: 0, duration: 0.75, stagger: 0.09, ease: "power3.out" },
            0.22,
          );
        } else {
          const brandAnimation = brandText.closest(`.${brandStyles.brandAnimation}`);

          if (brandAnimation) {
            entrance.fromTo(brandAnimation, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 0);
          }
        }

        entrance.call(releaseBackground, [], Math.min(heroBackgroundStartDelay, entrance.duration()));

        const readyObserver = new MutationObserver(startEntrance);

        function startEntrance() {
          if (document.documentElement.dataset.pageReady !== "true") {
            return;
          }

          readyObserver.disconnect();
          entrance.play();
        }

        readyObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-page-ready"],
        });
        startEntrance();

        const revealNavigationOnFocus = () => {
          entrance.progress(1).pause();
        };
        navigation.addEventListener("focusin", revealNavigationOnFocus);

        return () => {
          readyObserver.disconnect();
          navigation.removeEventListener("focusin", revealNavigationOnFocus);
          restoreLetterStyles.forEach((restoreStyles) => restoreStyles());
          releaseBackground();
        };
      });

      return () => mediaQueries.revert();
    },
    {
      scope: headerReference,
      dependencies: [isHeaderExpanded],
      revertOnUpdate: true,
    },
  );

  useGSAP(
    () => {
      const header = headerReference.current;
      const container = containerReference.current;
      const navigation = navigationReference.current;
      const brandText = brandTextReference.current;
      const title = titleReference.current;
      const description = descriptionReference.current;
      if (isLoading || !isHeaderExpanded || !header || !container || !navigation || !brandText || !title || !description) {
        return;
      }

      const mediaQueries = gsap.matchMedia();
      mediaQueries.add(
        headerAnimationMediaQuery,
        () => {
          const words = gsap.utils.toArray<HTMLElement>(`.${introductionStyles.siteHeaderWord}`, title);

          // Keep the grid stable; only transforms and opacity follow the scroll.
          const transition = gsap.timeline({
            defaults: {
              duration: headerTransitionDuration,
              ease: "power1.inOut",
            },
            scrollTrigger: {
              trigger: header,
              start: 0,
              end: introScrollDistance,
              scrub: introScrollSmoothingDuration,
              invalidateOnRefresh: true,
            },
          });

          words.forEach((word, wordIndex) => {
            transition.to(
              gsap.utils.selector(word)(`.${introductionStyles.siteHeaderLetterContent}`),
              {
                yPercent: -115,
                duration: 1.05,
                stagger: {
                  amount: 0.4,
                  from: wordIndex === 0 ? "start" : "end",
                },
              },
              wordIndex * 0.05,
            );
          });

          transition.to(
            description,
            {
              autoAlpha: 0,
              y: () => brandText.offsetHeight - title.offsetHeight - parseFloat(getComputedStyle(container).rowGap),
            },
            0,
          );

          transition.to(navigation, { y: () => navigation.offsetHeight - title.offsetHeight }, 0);

          gsap.set(brandText, { autoAlpha: 1 });
          gsap.utils.toArray<HTMLElement>(`.${brandStyles.siteHeaderBrandLetterContent}`, brandText).forEach((letter, letterIndex) => {
            transition.fromTo(
              letter,
              { yPercent: 300 },
              {
                yPercent: 0,
                duration: headerTransitionDuration - brandRevealStart,
                ease: brandLetterEasings[letterIndex % brandLetterEasings.length],
              },
              brandRevealStart,
            );
          });
        },
        header,
      );

      return () => mediaQueries.revert();
    },
    {
      scope: headerReference,
      dependencies: [isLoading, isHeaderExpanded],
      revertOnUpdate: true,
    },
  );
}
