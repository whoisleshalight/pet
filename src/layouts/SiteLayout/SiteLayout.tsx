import styles from "./SiteLayout.module.scss";
import { useContext, useEffect, useRef, useSyncExternalStore } from "react";
import { Outlet, useLocation } from "react-router";
import { portfolio } from "../../config/portfolio";
import { fullscreenPageMediaQuery } from "../../constants/mediaQueries";
import { CursorFollower } from "../../components/common/CursorFollower/CursorFollower";
import { Header } from "./Header/index";
import { Footer } from "./Footer/Footer.tsx";
import { getRouteMetadata } from "../../app/router/routeMetadata";
import { routePaths } from "../../app/router/routePaths";
import { DeferredResourcesContext } from "../../features/resourceLoading/DeferredResourcesContext";
import { InitialLoadingContext } from "../../features/resourceLoading/InitialLoadingContext";
import { useDeferredResources } from "../../features/resourceLoading/useDeferredResources";
import { SmoothScroll } from "./SmoothScroll/index";
import { RouteScrollReset } from "./SmoothScroll/RouteScrollReset";
import { usePageTransition } from "./PageTransition/usePageTransition";
import { ViewportControls } from "./ViewportControls/ViewportControls";

function subscribeToFullscreenViewport(onChange: () => void) {
  const mediaQuery = window.matchMedia(fullscreenPageMediaQuery);
  mediaQuery.addEventListener("change", onChange);

  return () => mediaQuery.removeEventListener("change", onChange);
}

function getFullscreenViewportSnapshot() {
  return window.matchMedia(fullscreenPageMediaQuery).matches;
}

export function SiteLayout() {
  const location = useLocation();
  const isLoading = useContext(InitialLoadingContext);
  const canLoadDeferredResources = useDeferredResources(location.key, isLoading);
  const headerReference = useRef<HTMLElement>(null);
  const scrollContentReference = useRef<HTMLDivElement>(null);
  const mainContentReference = useRef<HTMLElement>(null);
  const currentPage = getRouteMetadata(location.pathname);
  const isHomePage = location.pathname === routePaths.home;
  const pageTitle = currentPage.title;
  const headerVariant = currentPage?.headerVariant ?? "compact";
  const isFullscreenPage = currentPage?.isFullscreen ?? false;
  const isFullscreenViewport = useSyncExternalStore(subscribeToFullscreenViewport, getFullscreenViewportSnapshot, () => false);
  const isFullscreen = isFullscreenPage && isFullscreenViewport;
  const shouldShowFooter = (currentPage?.showFooter ?? true) && (!isFullscreenPage || !isFullscreenViewport);

  usePageTransition(mainContentReference);

  useEffect(() => {
    if (!pageTitle) {
      return;
    }

    document.title = `${pageTitle} — ${portfolio.firstName} ${portfolio.lastName}`;
  }, [pageTitle]);

  return (
    <DeferredResourcesContext.Provider value={canLoadDeferredResources}>
      <Header headerReference={headerReference} variant={headerVariant} />
      <SmoothScroll contentReference={scrollContentReference} navigationKey={location.key}>
        <div className={styles.scrollContent} ref={scrollContentReference}>
          <main
            className={`${styles.siteMain}${headerVariant === "expanded" ? ` ${styles.siteMainExpandedHeader}` : ""}`}
            id="main-content"
            data-page-entrance={isHomePage || undefined}
            ref={mainContentReference}
            tabIndex={-1}
          >
            <Outlet />
          </main>
          {shouldShowFooter && <Footer />}
        </div>
      </SmoothScroll>
      <ViewportControls contentReference={scrollContentReference} navigationKey={location.key} isScrollbarVisible={!isFullscreen} />
      <RouteScrollReset navigationKey={location.key} />
      <CursorFollower />
    </DeferredResourcesContext.Provider>
  );
}
