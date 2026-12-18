import { useRef } from "react";
import type { CSSProperties, RefObject } from "react";
import { Link, matchPath, useLocation } from "react-router";
import { routePaths } from "../../../app/router/routePaths";
import { Container } from "../../../components/ui/Container/index";
import { HeaderBrand } from "./HeaderBrand";
import { HeaderIntroduction } from "./HeaderIntroduction";
import { useHeaderAnimation } from "./hooks/useHeaderAnimation";
import styles from "./Header.module.scss";

const navigationItems = [
  { label: "Projects", path: routePaths.projects },
  { label: "News", path: routePaths.news },
  { label: "Contact", path: routePaths.contact },
];

export type HeaderVariant = "expanded" | "compact";

type HeaderProps = {
  headerReference: RefObject<HTMLElement | null>;
  variant?: HeaderVariant;
};

export function Header({ headerReference, variant = "compact" }: HeaderProps) {
  const { pathname } = useLocation();
  const isHeaderExpanded = variant === "expanded";
  const containerReference = useRef<HTMLDivElement>(null);
  const navigationReference = useRef<HTMLElement>(null);
  const brandTextReference = useRef<HTMLSpanElement>(null);
  const titleReference = useRef<HTMLDivElement>(null);
  const descriptionReference = useRef<HTMLDivElement>(null);

  useHeaderAnimation({
    headerReference,
    containerReference,
    navigationReference,
    brandTextReference,
    titleReference,
    descriptionReference,
    isHeaderExpanded,
  });

  return (
    <header ref={headerReference} className={`${styles.siteHeader}${isHeaderExpanded ? ` ${styles.siteHeaderExpanded}` : ""}`}>
      <Container ref={containerReference} className={styles.siteHeaderContainer}>
        <HeaderBrand isExpanded={isHeaderExpanded} textReference={brandTextReference} />
        {isHeaderExpanded && <HeaderIntroduction titleReference={titleReference} descriptionReference={descriptionReference} />}
        <nav ref={navigationReference} className={styles.siteHeaderNavigation}>
          <ul className={styles.siteHeaderLinks}>
            {navigationItems.map((navigationItem, navigationIndex) => {
              const revealStyle: CSSProperties & { "--navigation-index": number } = {
                "--navigation-index": navigationIndex,
              };

              return (
                <li key={navigationItem.path} className={styles.navigationItem} style={revealStyle}>
                  <span className={styles.navigationItemReveal}>
                    <Link
                      viewTransition={navigationItem.path !== pathname}
                      to={navigationItem.path}
                      className={styles.navigationLink}
                      data-active={Boolean(matchPath({ path: navigationItem.path, end: false }, pathname))}
                    >
                      {navigationItem.label}
                    </Link>
                  </span>
                </li>
              );
            })}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
