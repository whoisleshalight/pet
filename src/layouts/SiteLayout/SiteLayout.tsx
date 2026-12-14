import styles from "./SiteLayout.module.scss";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Outlet, useLocation } from "react-router";
import { portfolio } from "../../config/portfolio";
import { fullscreenPageMediaQuery } from "../../constants/mediaQueries";
import { Scrollbar } from "../../components/common/Scrollbar/index";
import { CursorFollower } from "../../components/common/CursorFollower/CursorFollower";
import { LocalClock } from "../../components/common/LocalClock/index";
import { CookieConsent } from "../../features/cookieConsent/CookieConsent";
import { Header } from "./Header/index";
import { Footer } from "./Footer/Footer.tsx";
import { getRouteMetadata } from "../../app/router/routeMetadata";
import { routePaths } from "../../app/router/routePaths";
import { SmoothScroll } from "./SmoothScroll/index";
import { RouteScrollReset } from "./SmoothScroll/RouteScrollReset";
import { usePageTransition } from "./PageTransition/usePageTransition";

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
    <>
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
      {!isFullscreen && <Scrollbar contentReference={scrollContentReference} navigationKey={location.key} />}
      <RouteScrollReset navigationKey={location.key} />
      <CursorFollower />
      <LocalClock className={styles.localClock} />
      <CookieConsent />
    </>
  );
}
