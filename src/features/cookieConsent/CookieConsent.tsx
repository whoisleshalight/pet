import { useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { InitialLoadingContext } from "../resourceLoading/InitialLoadingContext";
import { routePaths } from "../../app/router/routePaths";
import { portfolio } from "../../config/portfolio";
import { cookieSettingsEvent, readCookieConsent, saveCookieConsent } from "./cookieConsentStorage";
import { useCookieConsentAnimation } from "./useCookieConsentAnimation";
import type { CookieConsentView } from "./useCookieConsentAnimation";
import styles from "./CookieConsent.module.scss";

const cookieBannerDelayMs = 4000;

export function CookieConsent() {
  const isLoading = useContext(InitialLoadingContext);
  const isReady = !isLoading;
  const [choice, setChoice] = useState(readCookieConsent);
  const [view, setView] = useState<CookieConsentView>("closed");
  const [analytics, setAnalytics] = useState(choice?.analytics ?? false);
  const [storageError, setStorageError] = useState("");
  const rootReference = useRef<HTMLDivElement>(null);
  const headingReference = useRef<HTMLHeadingElement>(null);
  const openerReference = useRef<HTMLElement | null>(null);
  const titleIdentifier = useId();
  const descriptionIdentifier = useId();

  useCookieConsentAnimation(rootReference, view, isReady);

  const openPreferences = useCallback(() => {
    openerReference.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setAnalytics(choice?.analytics ?? false);
    setStorageError("");
    setView("preferences");
  }, [choice]);

  const closePreferences = useCallback(() => {
    setView(choice ? "closed" : "bar");
  }, [choice]);

  function saveChoice(allowAnalytics: boolean) {
    const savedChoice = saveCookieConsent(allowAnalytics);

    if (!savedChoice) {
      setStorageError("Your browser could not save this choice. Please allow site storage and try again.");
      return;
    }

    setChoice(savedChoice);
    setAnalytics(savedChoice.analytics);
    setStorageError("");
    setView("closed");
  }

  useEffect(() => {
    if (isLoading || choice || view !== "closed") {
      return;
    }

    const bannerTimeout = window.setTimeout(() => {
      setView("bar");
    }, cookieBannerDelayMs);

    return () => window.clearTimeout(bannerTimeout);
  }, [isLoading, choice, view]);

  useEffect(() => {
    window.addEventListener(cookieSettingsEvent, openPreferences);
    return () => window.removeEventListener(cookieSettingsEvent, openPreferences);
  }, [openPreferences]);

  useEffect(() => {
    if (view !== "preferences") {
      const opener = openerReference.current;

      if (opener?.isConnected && (view === "bar" || !rootReference.current?.contains(opener))) {
        opener.focus({ preventScroll: true });
      }

      openerReference.current = null;
      return;
    }

    headingReference.current?.focus({ preventScroll: true });

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePreferences();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [view, closePreferences]);

  return createPortal(
    <div className={styles.overlay}>
      <div ref={rootReference} className={styles.consent} inert={!isReady || view === "closed"}>
        <div className={styles.bar} data-consent-bar role="group" aria-label="Cookie consent" inert={view !== "bar"}>
          <p className={styles.message}>Can we use analytics cookies?</p>
          <div className={styles.choice}>
            <button type="button" className={styles.textButton} onClick={openPreferences}>
              Manage
            </button>
            <div className={styles.buttons}>
              <button type="button" className={styles.button} onClick={() => saveChoice(false)}>
                Reject
              </button>
              <button type="button" className={styles.button} onClick={() => saveChoice(true)}>
                Accept
              </button>
            </div>
          </div>
          {storageError && (
            <p className={styles.barError} role="alert">
              {storageError}
            </p>
          )}
        </div>

        <div
          className={styles.panel}
          data-consent-panel
          role="dialog"
          aria-labelledby={titleIdentifier}
          aria-describedby={descriptionIdentifier}
          inert={view !== "preferences"}
        >
          <div className={styles.scroll}>
            <div className={styles.heading}>
              <h2 ref={headingReference} id={titleIdentifier} tabIndex={-1} className={styles.title}>
                Cookies
              </h2>
              <button type="button" className={styles.textButton} onClick={closePreferences}>
                Hide details
              </button>
            </div>

            <p id={descriptionIdentifier} className={styles.description}>
              Your choice for {portfolio.shortName}. Change it any time using Cookie settings in the Privacy Policy.
            </p>

            <div className={styles.group}>
              <div className={styles.groupHeading}>
                <h3 className={styles.name}>Necessary</h3>
                <span className={styles.state}>Always on</span>
              </div>
              <p className={styles.description}>
                Remembers your cookie choice and supports navigation. Your preference is stored on this device for 180 days.
              </p>
            </div>

            <hr className={styles.divider} />

            <div className={styles.group}>
              <div className={styles.groupHeading}>
                <h3 className={styles.name}>Analytics</h3>
                <button
                  type="button"
                  role="switch"
                  aria-checked={analytics}
                  aria-label="Allow analytics cookies"
                  className={styles.toggle}
                  onClick={() => setAnalytics(!analytics)}
                >
                  <span className={styles.toggleFill} />
                  <span className={styles.toggleKnob} />
                </button>
              </div>
              <p className={styles.description}>
                Optional statistics to understand visits and improve the portfolio. No analytics service is currently connected, so this
                choice does not start tracking.
              </p>
            </div>

            {storageError && (
              <p className={styles.error} role="alert">
                {storageError}
              </p>
            )}

            <div className={styles.actions}>
              <button
                type="button"
                className={`${styles.button} ${styles.actionButton} ${styles.secondaryButton}`}
                onClick={() => saveChoice(analytics)}
              >
                Save choices
              </button>
              <div className={styles.buttons}>
                <button
                  type="button"
                  className={`${styles.button} ${styles.actionButton} ${styles.allButton}`}
                  onClick={() => saveChoice(false)}
                >
                  Reject all
                </button>
                <button
                  type="button"
                  className={`${styles.button} ${styles.actionButton} ${styles.allButton}`}
                  onClick={() => saveChoice(true)}
                >
                  Accept all
                </button>
              </div>
            </div>

            <div className={styles.policies}>
              <Link viewTransition className={styles.policyLink} to={routePaths.privacyPolicy}>
                Privacy Policy
              </Link>
              <Link viewTransition className={styles.policyLink} to={routePaths.termsOfService}>
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
