import {
  CheckCircle2,
  Clock,
  Download,
  Heart,
  ListMusic,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  User,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useGalaxy } from "../context/GalaxyContext";

export default function ProfileView() {
  const {
    user,
    favourites,
    recentlyPlayedSongs,
    playlists,
    pwa,
    navigate,
    openAuthModal,
    signOutUser,
    handleInstallClick,
  } = useGalaxy();

  const {
    isOnline,
    isInstalled,
    canPromptInstall,
    needRefresh,
    swStatus,
    applyUpdate,
    checkForUpdates,
  } = pwa;

  return (
    <div className="sp-page sp-profile-page">
      <section className="sp-profile-hero">
        <div className="sp-profile-avatar-wrap">
          {user?.picture ? (
            <img
              src={user.picture}
              alt={user.name}
              className="sp-profile-avatar"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="sp-profile-avatar-fallback">
              <User size={34} />
            </div>
          )}
        </div>

        <div className="sp-profile-info">
          <span className="sp-hero-kicker">
            {user ? "MUSIC GALAXY ACCOUNT" : "GUEST SESSION"}
          </span>
          <h1>{user?.name || "Welcome to Music Galaxy"}</h1>
          <p>
            {user?.email
              ? `${user.email} • Signed in via ${
                  user.provider === "google" ? "Google" : "Email"
                }`
              : "Sign in or create a free account to unlock full music playback across devices."}
          </p>

          <div className="sp-profile-actions">
            {user ? (
              <button
                type="button"
                className="sp-pill-btn sp-pill-outline"
                onClick={signOutUser}
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="sp-pill-btn sp-pill-green"
                  onClick={(e) => openAuthModal("signin", e)}
                >
                  <LogIn size={15} />
                  <span>Log In</span>
                </button>
                <button
                  type="button"
                  className="sp-pill-btn sp-pill-dark"
                  onClick={(e) => openAuthModal("signup", e)}
                >
                  <span>Create Account</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="sp-profile-grid">
        {/* Install App Card */}
        <section className="sp-profile-card">
          <div className="sp-profile-card-head">
            <Smartphone size={20} className="sp-accent-icon" />
            <div>
              <h2>Install Music Galaxy App</h2>
              <p>
                {isInstalled
                  ? "Running as an installed standalone Progressive Web App."
                  : canPromptInstall
                    ? "Ready for one-tap installation on this device."
                    : "Installable from your browser for faster app-like access."}
              </p>
            </div>
          </div>

          <div className="sp-profile-card-footer">
            {isInstalled ? (
              <span className="sp-status-badge ok">
                <CheckCircle2 size={14} />
                <span>Installed</span>
              </span>
            ) : (
              <button
                type="button"
                className="sp-pill-btn sp-pill-green"
                onClick={handleInstallClick}
              >
                <Download size={15} />
                <span>{canPromptInstall ? "Install App" : "How to Install"}</span>
              </button>
            )}
          </div>
        </section>

        {/* Connection & Updates Card */}
        <section className="sp-profile-card">
          <div className="sp-profile-card-head">
            {isOnline ? (
              <Wifi size={20} className="sp-accent-icon" />
            ) : (
              <WifiOff size={20} className="sp-warn-icon" />
            )}
            <div>
              <h2>Connection &amp; App Updates</h2>
              <p>
                Status: <strong>{isOnline ? "Online" : "Offline"}</strong> •
                Offline Shell:{" "}
                <strong>
                  {swStatus === "registered"
                    ? "Active"
                    : swStatus === "unsupported"
                      ? "Browser Unsupported"
                      : "Standby"}
                </strong>
              </p>
            </div>
          </div>

          <div className="sp-profile-card-footer">
            {needRefresh ? (
              <button
                type="button"
                className="sp-pill-btn sp-pill-green"
                onClick={applyUpdate}
              >
                <RefreshCw size={15} />
                <span>Apply Update</span>
              </button>
            ) : (
              <button
                type="button"
                className="sp-pill-btn sp-pill-dark"
                onClick={checkForUpdates}
              >
                <ShieldCheck size={15} />
                <span>Check for Updates</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Quick Library Shortcuts */}
      <section className="sp-section" style={{ marginTop: 24 }}>
        <div className="sp-section-head">
          <h2>Your Music Activity</h2>
        </div>
        <div className="sp-profile-stats">
          <button
            type="button"
            className="sp-profile-stat-card"
            onClick={() => navigate("/liked")}
          >
            <Heart size={20} />
            <strong>{favourites.length}</strong>
            <span>Liked Songs</span>
          </button>
          <button
            type="button"
            className="sp-profile-stat-card"
            onClick={() => navigate("/recent")}
          >
            <Clock size={20} />
            <strong>{recentlyPlayedSongs.length}</strong>
            <span>Recently Played</span>
          </button>
          <button
            type="button"
            className="sp-profile-stat-card"
            onClick={() => navigate("/library")}
          >
            <ListMusic size={20} />
            <strong>{playlists.length}</strong>
            <span>Custom Playlists</span>
          </button>
        </div>
      </section>
    </div>
  );
}
