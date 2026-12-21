import { openCookieSettings } from "./cookieConsentStorage";
import styles from "./CookieConsent.module.scss";

interface CookieSettingsButtonProps {
  className?: string;
}

export function CookieSettingsButton({ className = styles.textButton }: CookieSettingsButtonProps) {
  return (
    <button type="button" className={className} onClick={openCookieSettings}>
      Privacy settings
    </button>
  );
}
