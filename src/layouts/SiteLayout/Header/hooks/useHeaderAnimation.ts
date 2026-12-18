import { useContext, useLayoutEffect } from "react";
import type { RefObject } from "react";
import { InitialLoadingContext } from "../../../../features/resourceLoading/InitialLoadingContext";
import { gsap, useGSAP } from "../../../../lib/animation";
import brandStyles from "../HeaderBrand.module.scss";
import introductionStyles from "../HeaderIntroduction.module.scss";
import { headerAnimationMediaQuery, introScrollDistance, introScrollSmoothingDuration } from "../headerAnimationSettings";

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

  useLayoutEffect(() => {
    const header = headerReference.current;
    const navigation = navigationReference.current;

    if (!header || !navigation) {
      return;
    }

    const documentElement = document.documentElement;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const releaseBackground = () => {
      if (isHeaderExpanded) {
        documentElement.removeAttribute("data-header-entering");
      }
    };
    const synchronizeBackground = () => {
      if (
        isHeaderExpanded &&
        motionPreference.matches &&
        documentElement.dataset.pageReady !== "true" &&
        !header.hasAttribute("data-header-entrance-complete")
      ) {
        documentElement.setAttribute("data-header-entering", "");
      } else {
        releaseBackground();
      }
    };
    const handleNavigationTransitionStart = (event: TransitionEvent) => {
      if (event.propertyName === "transform" && event.target instanceof Element && navigation.contains(event.target)) {
        // Let the background initialize once the CSS entrance reaches the menu.
        releaseBackground();
      }
    };
    const revealHeaderOnFocus = () => {
      header.setAttribute("data-header-entrance-complete", "");
      releaseBackground();
    };

    synchronizeBackground();
    navigation.addEventListener("transitionstart", handleNavigationTransitionStart);
    navigation.addEventListener("focusin", revealHeaderOnFocus);
    motionPreference.addEventListener("change", synchronizeBackground);

    return () => {
      navigation.removeEventListener("transitionstart", handleNavigationTransitionStart);
      navigation.removeEventListener("focusin", revealHeaderOnFocus);
      motionPreference.removeEventListener("change", synchronizeBackground);
      header.removeAttribute("data-header-entrance-complete");
      releaseBackground();
    };
  }, [headerReference, navigationReference, isHeaderExpanded]);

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

          // Keep the flex layout stable; only transforms and opacity follow the scroll.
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

          transition.to(navigation, { y: () => -title.offsetHeight - parseFloat(getComputedStyle(container).rowGap) }, 0);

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
