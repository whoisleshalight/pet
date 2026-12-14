import { useContext } from "react";
import type { RefObject } from "react";
import { useLocation } from "react-router";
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
  const { pathname } = useLocation();
  const isLoading = useContext(InitialLoadingContext);

  useGSAP(
    () => {
      const header = headerReference.current;
      const navigation = navigationReference.current;
      const brandText = brandTextReference.current;
      const title = titleReference.current;

      if (isLoading || !header || !navigation || !brandText || !document.querySelector("[data-page-entrance]")) {
        return;
      }

      const mediaQueries = gsap.matchMedia();

      mediaQueries.add("(prefers-reduced-motion: no-preference)", () => {
        const entrance = gsap.timeline();

        entrance.from(
          navigation.querySelectorAll("a"),
          {
            opacity: 0,
            y: 16,
            duration: 0.8,
            stagger: 0.08,
            ease: "power3.out",
          },
          0.2,
        );

        if (!isHeaderExpanded) {
          entrance.from(brandText, { opacity: 0, y: 16, duration: 0.9, ease: "power3.out" }, 0);
          return;
        }

        if (!title) {
          return;
        }

        const words = gsap.utils.toArray<HTMLElement>(`.${introductionStyles.siteHeaderWord}`, title);

        words.forEach((word, wordIndex) => {
          entrance.fromTo(
            word.querySelectorAll(`.${introductionStyles.siteHeaderLetterReveal}`),
            { yPercent: 120, rotation: 6 },
            {
              yPercent: 0,
              rotation: 0,
              duration: 1.2,
              ease: "power4.out",
              stagger: {
                amount: 0.35,
                from: wordIndex === 0 ? "start" : "end",
              },
            },
            0.12 + wordIndex * 0.16,
          );
        });

        entrance.from(
          header.querySelectorAll(`.${introductionStyles.siteHeaderDescriptionContent}`),
          { opacity: 0, y: 16, duration: 0.9, ease: "power3.out" },
          0.4,
        );
      });

      return () => mediaQueries.revert();
    },
    {
      scope: headerReference,
      dependencies: [isLoading, isHeaderExpanded, pathname],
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
