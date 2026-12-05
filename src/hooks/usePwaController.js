import { useCallback, useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";

function detectStandaloneMode() {
  if (typeof window === "undefined") return false;
  const mq = window.matchMedia?.("(display-mode: standalone)")?.matches;
  const iosStandalone = window.navigator?.standalone === true;
  return Boolean(mq || iosStandalone);
}

function detectInstallPlatform() {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIos) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

export function usePwaController({ onNotify } = {}) {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [isInstalled, setIsInstalled] = useState(() => detectStandaloneMode());
  const [canPromptInstall, setCanPromptInstall] = useState(false);
  const [installOutcome, setInstallOutcome] = useState(null); // null | 'accepted' | 'dismissed'
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [swStatus, setSwStatus] = useState("idle"); // 'idle' | 'registered' | 'unsupported' | 'error'

  const deferredPromptRef = useRef(null);
  const updateSwRef = useRef(null);
  const registrationRef = useRef(null);
  const notifyRef = useRef(onNotify);
  notifyRef.current = onNotify;

  const platform = detectInstallPlatform();

  // Online / Offline listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      notifyRef.current?.("🌐 Back online — streaming and search restored.");
    };
    const handleOffline = () => {
      setIsOnline(false);
      notifyRef.current?.(
        "📡 You are offline — cached interface and saved library remain available."
      );
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Standalone display-mode + install events
  useEffect(() => {
    const mediaQuery = window.matchMedia?.("(display-mode: standalone)");
    const handleDisplayModeChange = (e) => {
      if (e.matches) {
        setIsInstalled(true);
        setCanPromptInstall(false);
        deferredPromptRef.current = null;
      }
    };

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      deferredPromptRef.current = e;
      setCanPromptInstall(true);
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanPromptInstall(false);
      setIsInstalled(true);
      setInstallOutcome("accepted");
      setInstallGuideOpen(false);
      notifyRef.current?.("🚀 Music Galaxy installed successfully!");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    mediaQuery?.addEventListener?.("change", handleDisplayModeChange);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      mediaQuery?.removeEventListener?.("change", handleDisplayModeChange);
    };
  }, []);

  // Service worker registration with non-intrusive prompt updates
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      setSwStatus("unsupported");
      return;
    }

    let updateTimer = null;
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
      onOfflineReady() {
        setOfflineReady(true);
      },
      onRegisteredSW(_swUrl, registration) {
        if (registration) {
          registrationRef.current = registration;
          setSwStatus("registered");
          // Periodic background update check (once per hour) without interrupting playback
          updateTimer = window.setInterval(() => {
            if (navigator.onLine) {
              registration.update().catch(() => {});
            }
          }, 60 * 60 * 1000);
        }
      },
      onRegisterError() {
        setSwStatus("error");
      },
    });

    updateSwRef.current = updateSW;

    return () => {
      if (updateTimer) {
        window.clearInterval(updateTimer);
      }
    };
  }, []);

  const triggerInstall = useCallback(
    async (e) => {
      if (e) e.preventDefault();

      if (isInstalled) {
        notifyRef.current?.("✅ Music Galaxy is already installed on this device.");
        return { outcome: "already-installed" };
      }

      const promptEvent = deferredPromptRef.current;
      if (promptEvent) {
        try {
          await promptEvent.prompt();
          const choice = await promptEvent.userChoice;
          setInstallOutcome(choice?.outcome || null);
          if (choice?.outcome === "accepted") {
            deferredPromptRef.current = null;
            setCanPromptInstall(false);
            notifyRef.current?.("⬇️ Installing Music Galaxy...");
          } else {
            notifyRef.current?.(
              "Installation dismissed — you can install anytime from the header or Profile."
            );
          }
          return { outcome: choice?.outcome || "dismissed" };
        } catch {
          setInstallGuideOpen(true);
          return { outcome: "manual-guide" };
        }
      }

      setInstallGuideOpen(true);
      return { outcome: "manual-guide" };
    },
    [isInstalled]
  );

  const closeInstallGuide = useCallback(() => {
    setInstallGuideOpen(false);
  }, []);

  const applyUpdate = useCallback(async () => {
    if (updateSwRef.current) {
      await updateSwRef.current(true);
    } else {
      window.location.reload();
    }
  }, []);

  const dismissUpdate = useCallback(() => {
    setNeedRefresh(false);
  }, []);

  const checkForUpdates = useCallback(async () => {
    if (!navigator.onLine) {
      notifyRef.current?.("📡 Connect to the internet to check for updates.");
      return false;
    }
    if (!registrationRef.current) {
      notifyRef.current?.("ℹ️ App shell check works on deployed/preview builds.");
      return false;
    }
    try {
      await registrationRef.current.update();
      if (registrationRef.current.waiting) {
        setNeedRefresh(true);
      } else {
        notifyRef.current?.("✅ Music Galaxy is up to date.");
      }
      return true;
    } catch {
      notifyRef.current?.("⚠️ Could not check for updates right now.");
      return false;
    }
  }, []);

  return {
    isOnline,
    isInstalled,
    canPromptInstall,
    installOutcome,
    installGuideOpen,
    needRefresh,
    offlineReady,
    swStatus,
    platform,
    triggerInstall,
    closeInstallGuide,
    applyUpdate,
    dismissUpdate,
    checkForUpdates,
  };
}
