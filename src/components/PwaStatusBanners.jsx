import { RefreshCw, Sparkles, WifiOff, X } from "lucide-react";
import { useGalaxy } from "../context/GalaxyContext";

export function OfflineStatusBanner() {
  const { pwa, trendingState, showToast } = useGalaxy();

  if (pwa.isOnline) return null;

  const handleRetry = () => {
    if (navigator.onLine) {
      trendingState.retry?.();
      showToast("🔄 Reconnected — refreshing charts...");
    } else {
      showToast("📡 Still offline — check Wi-Fi or mobile data and try again.");
    }
  };

  return (
    <div className="sp-offline-banner" role="status" aria-live="polite">
      <div className="sp-offline-copy">
        <WifiOff size={15} />
        <span>
          Offline mode — cached app shell &amp; saved library are available. Live
          streaming needs internet.
        </span>
      </div>
      <button
        type="button"
        className="sp-offline-retry"
        onClick={handleRetry}
      >
        <RefreshCw size={13} />
        <span>Retry</span>
      </button>
    </div>
  );
}

export function UpdatePromptBanner() {
  const { pwa } = useGalaxy();

  if (!pwa.needRefresh) return null;

  return (
    <div
      className="mg-update-toast"
      role="status"
      aria-live="polite"
      aria-label="App update available"
    >
      <div className="mg-update-copy">
        <Sparkles size={16} />
        <div>
          <strong>Update ready</strong>
          <span>Refresh when convenient to load the latest version.</span>
        </div>
      </div>
      <div className="mg-update-actions">
        <button
          type="button"
          className="sp-pill-btn sp-pill-green mg-update-btn"
          onClick={pwa.applyUpdate}
        >
          Refresh
        </button>
        <button
          type="button"
          className="sp-icon-subtle"
          aria-label="Dismiss update notification"
          onClick={pwa.dismissUpdate}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
