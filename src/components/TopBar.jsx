import {
  ChevronLeft,
  ChevronRight,
  Download,
  LogOut,
  Search,
  User,
  X,
} from "lucide-react";
import { useGalaxy } from "../context/GalaxyContext";

export default function TopBar() {
  const {
    route,
    navigate,
    user,
    pwa,
    searchQuery,
    setSearchQuery,
    handleInstallClick,
    openAuthModal,
    signOutUser,
  } = useGalaxy();

  const handleSearchFocus = () => {
    if (route.page !== "search") {
      navigate("/search");
    }
  };

  return (
    <header className="sp-topbar">
      <div className="sp-topbar-left">
        <div className="sp-history-btns">
          <button
            type="button"
            className="sp-circle-btn"
            aria-label="Go back"
            title="Back"
            onClick={() => window.history.back()}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="sp-circle-btn"
            aria-label="Go forward"
            title="Forward"
            onClick={() => window.history.forward()}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <button
          type="button"
          className="sp-mobile-brand"
          onClick={() => navigate("/")}
        >
          <img
            src={`${import.meta.env.BASE_URL}assets/images/music-galaxy-logo.png`}
            alt="Music Galaxy"
          />
          <span>Music Galaxy</span>
        </button>

        <div className="sp-top-search">
          <Search size={16} className="sp-top-search-icon" />
          <input
            type="text"
            placeholder="What do you want to play?"
            aria-label="Search songs, artists, albums"
            value={searchQuery}
            onFocus={handleSearchFocus}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (route.page !== "search") navigate("/search");
            }}
          />
          {searchQuery && (
            <button
              type="button"
              className="sp-top-search-clear"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="sp-topbar-right">
        {!pwa.isInstalled && (
          <button
            type="button"
            className={`sp-pill-btn sp-pill-ghost sp-install-btn ${
              pwa.canPromptInstall ? "ready" : ""
            }`}
            onClick={handleInstallClick}
            title={
              pwa.canPromptInstall
                ? "Install Music Galaxy App"
                : "How to install Music Galaxy"
            }
          >
            <Download size={15} />
            <span>Install App</span>
          </button>
        )}

        {user?.name ? (
          <div className="sp-user-cluster">
            <button
              type="button"
              className="sp-user-pill"
              onClick={() => navigate("/profile")}
              title={`${user.name} — View Profile`}
            >
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="sp-user-avatar"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="sp-user-avatar-fallback">
                  <User size={14} />
                </span>
              )}
              <span className="sp-user-name">{user.name}</span>
            </button>
            <button
              type="button"
              className="sp-circle-btn sp-logout-btn"
              title="Sign out"
              aria-label="Sign out"
              onClick={signOutUser}
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <div className="sp-auth-actions">
            <button
              type="button"
              className="sp-text-btn"
              onClick={(e) => openAuthModal("signup", e)}
            >
              Sign up
            </button>
            <button
              type="button"
              className="sp-pill-btn sp-pill-white"
              onClick={(e) => openAuthModal("signin", e)}
            >
              Log in
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
