import {
  CheckCircle2,
  Download,
  MoreVertical,
  Share,
  Smartphone,
  X,
} from "lucide-react";
import { useGalaxy } from "../context/GalaxyContext";

export default function InstallGuideModal() {
  const { pwa } = useGalaxy();
  const {
    installGuideOpen,
    closeInstallGuide,
    platform,
    canPromptInstall,
    triggerInstall,
    isInstalled,
  } = pwa;

  if (!installGuideOpen) return null;

  return (
    <div
      className="mg-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="installGuideTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeInstallGuide();
      }}
    >
      <div className="mg-modal mg-install-modal">
        <button
          type="button"
          className="mg-modal-close"
          aria-label="Close"
          onClick={closeInstallGuide}
        >
          <X size={18} />
        </button>

        <div className="mg-install-head">
          <img
            src={`${import.meta.env.BASE_URL}icons/icon-192x192.png`}
            alt="Music Galaxy"
            className="mg-install-icon"
          />
          <div>
            <h2 id="installGuideTitle">Install Music Galaxy</h2>
            <p className="mg-modal-subtitle" style={{ marginBottom: 0 }}>
              Add Music Galaxy to your home screen or desktop for a fast,
              standalone app experience.
            </p>
          </div>
        </div>

        {isInstalled ? (
          <div className="mg-install-status ok">
            <CheckCircle2 size={18} />
            <span>Music Galaxy is already running in standalone mode.</span>
          </div>
        ) : (
          <div className="mg-install-steps">
            {platform === "ios" && (
              <div className="mg-install-card active">
                <div className="mg-install-card-title">
                  <Share size={16} />
                  <span>iPhone &amp; iPad (Safari)</span>
                </div>
                <ol>
                  <li>
                    Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                  </li>
                  <li>
                    Scroll down and select <strong>Add to Home Screen</strong>.
                  </li>
                  <li>
                    Tap <strong>Add</strong> in the top-right corner.
                  </li>
                </ol>
              </div>
            )}

            {platform === "android" && (
              <div className="mg-install-card active">
                <div className="mg-install-card-title">
                  <MoreVertical size={16} />
                  <span>Android (Chrome / Edge)</span>
                </div>
                <ol>
                  <li>
                    Tap the browser <strong>Menu (⋮)</strong> button in the top
                    corner.
                  </li>
                  <li>
                    Choose <strong>Install app</strong> or{" "}
                    <strong>Add to Home screen</strong>.
                  </li>
                  <li>
                    Confirm <strong>Install</strong> to add the Music Galaxy app
                    icon.
                  </li>
                </ol>
              </div>
            )}

            {platform === "desktop" && (
              <div className="mg-install-card active">
                <div className="mg-install-card-title">
                  <Smartphone size={16} />
                  <span>Desktop (Chrome / Edge)</span>
                </div>
                <ol>
                  <li>
                    Look for the <strong>Install</strong> icon on the right side
                    of the address bar.
                  </li>
                  <li>
                    Or open the browser menu <strong>(⋮) → Cast, save, and share → Install Music Galaxy</strong>.
                  </li>
                </ol>
              </div>
            )}

            {platform !== "ios" && platform !== "android" && (
              <p className="mg-install-note">
                Tip: On Safari or Firefox desktop, use your browser&apos;s{" "}
                <strong>Add to Dock / Home Screen</strong> option if supported.
              </p>
            )}
          </div>
        )}

        <div className="mg-modal-actions">
          {canPromptInstall && !isInstalled && (
            <button
              type="button"
              className="mg-btn mg-btn-primary"
              onClick={triggerInstall}
            >
              <Download size={15} />
              <span>Install Now</span>
            </button>
          )}
          <button
            type="button"
            className="mg-btn mg-btn-ghost"
            onClick={closeInstallGuide}
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
