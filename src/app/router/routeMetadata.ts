import { matchPath } from "react-router";
import { routePaths } from "./routePaths";

interface RouteMetadata {
  path: string;
  title?: string;
  headerVariant?: "expanded" | "compact";
  isFullscreen?: boolean;
  showFooter?: boolean;
}

const routes: RouteMetadata[] = [
  { path: routePaths.home, title: "Home", headerVariant: "expanded" },
  { path: routePaths.news, title: "News", isFullscreen: true },
  { path: routePaths.article },
  { path: routePaths.projects, title: "Projects" },
  { path: routePaths.project },
  { path: routePaths.contact, title: "Contact" },
  { path: routePaths.privacyPolicy, title: "Privacy Policy" },
  { path: routePaths.termsOfService, title: "Terms of Service" },
];

const fallback: RouteMetadata = {
  path: "*",
  title: "Page not found",
  showFooter: false,
};

export function getRouteMetadata(pathname: string): RouteMetadata {
  return routes.find((route) => matchPath({ path: route.path, end: true }, pathname)) ?? fallback;
}
