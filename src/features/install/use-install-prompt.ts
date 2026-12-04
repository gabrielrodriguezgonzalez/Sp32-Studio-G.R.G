import { useCallback, useEffect, useState } from "react";

/** Chromium's install prompt; not in the DOM typings because it is still non-standard. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    /** Captured by the small inline script in index.html before React loads. */
    __sp32InstallPrompt?: InstallPromptEvent | null;
  }
}

const DISMISSED_KEY = "sp32:install-dismissed";
const AVAILABLE_EVENT = "sp32:install-available";

/** Already running from the home screen (or the Android APK): nothing to offer. */
function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const media = window.matchMedia?.("(display-mode: standalone)").matches ?? false;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  // The Android APK serves the same files from https://app.local inside a WebView.
  const apk = window.location?.hostname === "app.local";
  return media || iosStandalone || apk;
}

/** iOS and iPadOS never fire `beforeinstallprompt`: they get the Share → Add to Home Screen note. */
function isIos(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/**
 * Captures the browser's install offer so the guide can show its own button, and remembers a
 * dismissal so the banner does not come back on every visit.
 */
export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(
    () => window.__sp32InstallPrompt ?? null,
  );
  const [installed, setInstalled] = useState(isStandalone);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onAvailable = () => setPromptEvent(window.__sp32InstallPrompt ?? null);
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      window.__sp32InstallPrompt = null;
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener(AVAILABLE_EVENT, onAvailable);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener(AVAILABLE_EVENT, onAvailable);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    await promptEvent.userChoice;
    setPromptEvent(null);
    window.__sp32InstallPrompt = null;
  }, [promptEvent]);

  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Private mode: the banner just comes back next time.
    }
  }, []);

  return {
    canInstall: promptEvent !== null,
    ios: isIos(),
    visible: !installed && !dismissed,
    install,
    dismiss,
  };
}
