import { useContext, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import { createPortal } from "react-dom";
import { LocalClock } from "../../../components/common/LocalClock/index";
import { Scrollbar } from "../../../components/common/Scrollbar/index";
import { CookieConsent } from "../../../features/cookieConsent/CookieConsent";
import { InitialLoadingContext } from "../../../features/resourceLoading/InitialLoadingContext";
import styles from "./ViewportControls.module.scss";

interface ViewportControlsProps {
  contentReference: RefObject<HTMLElement | null>;
  navigationKey: string;
  isScrollbarVisible: boolean;
}

export function ViewportControls({ contentReference, navigationKey, isScrollbarVisible }: ViewportControlsProps) {
  const isLoading = useContext(InitialLoadingContext);
  const controlsReference = useRef<HTMLDivElement>(null);
  const bottomBarReference = useRef<HTMLDivElement>(null);
  const cookieLayerReference = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const controls = controlsReference.current;
    const bottomBar = bottomBarReference.current;
    const cookieLayer = cookieLayerReference.current;

    if (!controls || !bottomBar || !cookieLayer) {
      return;
    }

    const clock = bottomBar.querySelector<HTMLElement>(`.${styles.localClock}`);

    const updateControlsLayout = () => {
      const controlsStyles = getComputedStyle(controls);
      const clockWidth = clock?.offsetWidth ?? 0;
      const clockHeight = clock?.offsetHeight ?? 0;
      const availableCookieWidth = Math.max(0, bottomBar.clientWidth - clockWidth);
      const bottomBarHeight = Math.max(clockHeight, parseFloat(getComputedStyle(bottomBar).minHeight));
      const availableHeight =
        controls.clientHeight - parseFloat(controlsStyles.paddingTop) - parseFloat(controlsStyles.paddingBottom) - bottomBarHeight;
      const topPadding = Math.min(bottomBarHeight, Math.max(0, availableHeight));

      // The floating cookie panel must not reduce the scrollbar's available height.
      cookieLayer.style.left = controlsStyles.paddingLeft;
      cookieLayer.style.bottom = controlsStyles.paddingBottom;
      cookieLayer.style.maxWidth = `${availableCookieWidth}px`;
      controls.style.setProperty("--scrollbar-top-padding", `${topPadding}px`);
    };

    const resizeObserver = new ResizeObserver(updateControlsLayout);
    resizeObserver.observe(controls);
    resizeObserver.observe(bottomBar);
    if (clock) {
      resizeObserver.observe(clock);
    }
    updateControlsLayout();

    return () => {
      resizeObserver.disconnect();
      controls.style.removeProperty("--scrollbar-top-padding");
    };
  }, []);

  return createPortal(
    <>
      <div ref={controlsReference} className={styles.viewportControls} inert={isLoading}>
        <div className={styles.scrollRegion}>
          {isScrollbarVisible && <Scrollbar contentReference={contentReference} navigationKey={navigationKey} />}
        </div>
        <div ref={bottomBarReference} className={styles.bottomBar}>
          <LocalClock className={styles.localClock} />
        </div>
      </div>
      <div ref={cookieLayerReference} className={styles.cookieLayer} inert={isLoading}>
        <CookieConsent />
      </div>
    </>,
    document.body,
  );
}
