export interface CookieConsentChoice {
  version: 1;
  analytics: boolean;
  savedAt: number;
}

export const cookieConsentStorageKey = "whoisleshalight.cookie-consent";
export const cookieSettingsEvent = "portfolio:open-cookie-settings";
export const cookieConsentLifetime = 180 * 24 * 60 * 60 * 1000;

export function readCookieConsent(): CookieConsentChoice | null {
  try {
    const storedValue = window.localStorage.getItem(cookieConsentStorageKey);

    if (!storedValue) {
      return null;
    }

    const choice: unknown = JSON.parse(storedValue);

    if (
      typeof choice !== "object" ||
      choice === null ||
      !("version" in choice) ||
      choice.version !== 1 ||
      !("analytics" in choice) ||
      typeof choice.analytics !== "boolean" ||
      !("savedAt" in choice) ||
      typeof choice.savedAt !== "number" ||
      !Number.isFinite(choice.savedAt) ||
      choice.savedAt > Date.now() ||
      Date.now() - choice.savedAt >= cookieConsentLifetime
    ) {
      return null;
    }

    return { version: 1, analytics: choice.analytics, savedAt: choice.savedAt };
  } catch (error) {
    console.warn("Unable to read cookie preferences from browser storage.", error);
    return null;
  }
}

export function saveCookieConsent(analytics: boolean): CookieConsentChoice | null {
  const choice: CookieConsentChoice = { version: 1, analytics, savedAt: Date.now() };

  try {
    window.localStorage.setItem(cookieConsentStorageKey, JSON.stringify(choice));
    return choice;
  } catch (error) {
    console.warn("Unable to save cookie preferences to browser storage.", error);
    return null;
  }
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(cookieSettingsEvent));
}
