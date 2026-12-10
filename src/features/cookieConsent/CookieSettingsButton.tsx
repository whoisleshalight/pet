import { openCookieSettings } from "./cookieConsentStorage";
import styles from "./CookieConsent.module.scss";

export function CookieSettingsButton() {
  return (
    <button type="button" className={styles.textButton} onClick={openCookieSettings}>
      Cookie settings
    </button>
  );
}
