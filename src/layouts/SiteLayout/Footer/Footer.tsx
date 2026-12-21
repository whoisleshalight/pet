import { useRef } from "react";
import type { MouseEvent } from "react";
import { Link, matchPath, useLocation } from "react-router";
import { Container } from "../../../components/ui/Container/index";
import { portfolio } from "../../../config/portfolio";
import { CookieSettingsButton } from "../../../features/cookieConsent/CookieSettingsButton";
import { scrollToTop } from "../../../lib/scroll";
import { routePaths } from "../../../app/router/routePaths";
import { useFooterAnimation } from "./hooks/useFooterAnimation";
import sectionStyles from "../../../components/ui/Section/Section.module.scss";
import styles from "./Footer.module.scss";

const currentYear = new Date().getFullYear();
const navigationLinks = [
  { label: "Home", path: routePaths.home },
  { label: "Projects", path: routePaths.projects },
  { label: "News", path: routePaths.news },
  { label: "Contact", path: routePaths.contact },
];
const socialLinks = ["Upwork", "Fiverr", "WhatsApp", "Telegram"];
const legalLinks = [
  { label: "Privacy Policy", path: routePaths.privacyPolicy },
  { label: "Terms of Service", path: routePaths.termsOfService },
];
const brandBlinds = Array.from({ length: 6 }, (_, index) => index);

function preventPlaceholderNavigation(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
}

export function Footer() {
  const footerReference = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const { contextSafe } = useFooterAnimation(footerReference, pathname);

  const handleHomeClick = contextSafe((event: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== routePaths.home || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    scrollToTop();
  });

  return (
    <footer ref={footerReference} className={`${sectionStyles.section} ${styles.footer}`}>
      <div className={styles.footerInner}>
        <Container className={styles.footerContainer}>
          <div className={styles.masthead}>
            <div className={styles.brand}>
              <span className={styles.brandText}>{portfolio.shortName}</span>
              <span className={styles.brandCurtain}>
                {brandBlinds.map((blind) => {
                  return <span key={blind} className={styles.brandBlind} />;
                })}
              </span>
            </div>
          </div>

          <div className={styles.columns}>
            <nav className={styles.linkGroup}>
              <h2 className={styles.groupTitle}>Navigation</h2>
              <ul className={styles.linkList}>
                {navigationLinks.map((navigationLink) => {
                  return (
                    <li key={navigationLink.path}>
                      <Link
                        viewTransition={navigationLink.path !== pathname}
                        to={navigationLink.path}
                        className={styles.footerLink}
                        data-active={Boolean(
                          matchPath({ path: navigationLink.path, end: navigationLink.path === routePaths.home }, pathname),
                        )}
                        onClick={navigationLink.path === routePaths.home ? handleHomeClick : undefined}
                      >
                        {navigationLink.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <nav className={styles.linkGroup}>
              <h2 className={styles.groupTitle}>Social</h2>
              <ul className={styles.linkList}>
                {socialLinks.map((label) => {
                  return (
                    <li key={label}>
                      <a href="#" className={styles.footerLink} onClick={preventPlaceholderNavigation}>
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <nav className={styles.linkGroup}>
              <h2 className={styles.groupTitle}>Legal</h2>
              <ul className={styles.linkList}>
                {legalLinks.map((legalLink) => {
                  return (
                    <li key={legalLink.path}>
                      <Link
                        viewTransition={legalLink.path !== pathname}
                        to={legalLink.path}
                        className={styles.footerLink}
                        data-active={Boolean(matchPath({ path: legalLink.path, end: false }, pathname))}
                      >
                        {legalLink.label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <CookieSettingsButton className={styles.footerLink} />
                </li>
              </ul>
            </nav>
          </div>

          <div className={styles.bottom}>
            <p className={styles.copyright}>
              © {currentYear} {portfolio.shortName}. All rights reserved.
            </p>
          </div>
        </Container>
      </div>
    </footer>
  );
}
