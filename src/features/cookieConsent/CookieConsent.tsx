import { useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router";
import { InitialLoadingContext } from "../resourceLoading/InitialLoadingContext";
import { routePaths } from "../../app/router/routePaths";
import { cookieSettingsEvent, readCookieConsent, saveCookieConsent } from "./cookieConsentStorage";
import { useCookieConsentAnimation } from "./useCookieConsentAnimation";
import type { CookieConsentView } from "./useCookieConsentAnimation";
import styles from "./CookieConsent.module.scss";

const cookieBannerDelayMs = 300;

export function CookieConsent() {
  const analyticsLabelId = useId();
  const analyticsDescriptionId = useId();
  const isLoading = useContext(InitialLoadingContext);
  const isReady = !isLoading;
  const [choice, setChoice] = useState(readCookieConsent);
  const [view, setView] = useState<CookieConsentView>("closed");
  const [analytics, setAnalytics] = useState(choice?.analytics ?? false);
  const [storageError, setStorageError] = useState("");
  const rootReference = useRef<HTMLDivElement>(null);
  const headingReference = useRef<HTMLHeadingElement>(null);
  const openerReference = useRef<HTMLElement | null>(null);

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

    function collapsePreferences() {
      setView("bar");
    }

    function handleOutsideInteraction(event: Event) {
      if (!(event.target instanceof Node) || rootReference.current?.contains(event.target)) {
        return;
      }

      if (event.type === "pointerdown") {
        // Let the clicked element receive focus instead of restoring the opener.
        openerReference.current = null;
      }

      collapsePreferences();
    }

    window.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", collapsePreferences, { passive: true });
    document.addEventListener("pointerdown", handleOutsideInteraction, true);
    document.addEventListener("wheel", handleOutsideInteraction, { capture: true, passive: true });
    document.addEventListener("touchmove", handleOutsideInteraction, { capture: true, passive: true });

    return () => {
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", collapsePreferences);
      document.removeEventListener("pointerdown", handleOutsideInteraction, true);
      document.removeEventListener("wheel", handleOutsideInteraction, true);
      document.removeEventListener("touchmove", handleOutsideInteraction, true);
    };
  }, [view, closePreferences]);

  return (
    <div className={styles.overlay}>
      <div ref={rootReference} className={styles.consent} inert={!isReady || view === "closed"}>
        <div className={styles.bar} data-consent-bar inert={view !== "bar"}>
          <p className={styles.message}>Allow optional analytics?</p>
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
          {storageError && <p className={styles.barError}>{storageError}</p>}
        </div>

        <div className={styles.panel} data-consent-panel inert={view !== "preferences"}>
          <div className={styles.scroll}>
            <div className={styles.heading}>
              <h2 ref={headingReference} tabIndex={-1} className={styles.title}>
                Privacy preferences
              </h2>
              <button type="button" className={styles.textButton} onClick={closePreferences}>
                Hide details
              </button>
            </div>

            <p className={styles.description}>
              Choose whether to allow optional analytics. You can change your choice anytime in Privacy settings.
            </p>

            <div className={styles.group}>
              <div className={styles.groupHeading}>
                <h3 className={styles.name}>Essential storage</h3>
                <span className={styles.state}>Always on</span>
              </div>
              <p className={styles.description}>Saves your privacy preferences on this device for 180 days.</p>
            </div>

            <hr className={styles.divider} />

            <div className={styles.group}>
              <div className={styles.groupHeading}>
                <h3 id={analyticsLabelId} className={styles.name}>
                  Cloudflare Web Analytics
                </h3>
                <button
                  type="button"
                  role="switch"
                  aria-checked={analytics}
                  aria-labelledby={analyticsLabelId}
                  aria-describedby={analyticsDescriptionId}
                  className={styles.toggle}
                  data-checked={analytics}
                  onClick={() => setAnalytics(!analytics)}
                >
                  <span className={styles.toggleFill} />
                  <span className={styles.toggleKnob} />
                </button>
              </div>
              <p id={analyticsDescriptionId} className={styles.description}>
                Optional visit and page performance statistics. Cloudflare Web Analytics is not connected yet; saving this preference does
                not start data collection.
              </p>
            </div>

            {storageError && <p className={styles.error}>{storageError}</p>}

            <div className={styles.actions}>
              <button
                type="button"
                className={`${styles.button} ${styles.actionButton} ${styles.secondaryButton}`}
                onClick={() => saveChoice(analytics)}
              >
                Save preferences
              </button>
              <div className={styles.buttons}>
                <button
                  type="button"
                  className={`${styles.button} ${styles.actionButton} ${styles.allButton}`}
                  onClick={() => saveChoice(false)}
                >
                  Reject
                </button>
                <button
                  type="button"
                  className={`${styles.button} ${styles.actionButton} ${styles.allButton}`}
                  onClick={() => saveChoice(true)}
                >
                  Accept
                </button>
              </div>
            </div>

            <div className={styles.policies}>
              <Link viewTransition className={styles.policyLink} to={routePaths.privacyPolicy}>
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
