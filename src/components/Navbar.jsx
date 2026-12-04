import { useEffect, useRef, useState } from "react";
import { useGalaxy } from "../context/GalaxyContext";

export default function Navbar() {
  const {
    user,
    searchQuery,
    setSearchQuery,
    goHome,
    showFavourites,
    scrollToMain,
    handleInstallClick,
    openAuthModal,
    signOutUser,
  } = useGalaxy();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onDocClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [mobileMenuOpen]);

  const closeMenu = () => setMobileMenuOpen(false);
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <nav
      ref={navRef}
      className={`mg-navbar ${scrolled ? "scrolled" : ""} ${mobileMenuOpen ? "menu-open" : ""}`}
      id="mgNavbar"
    >
      <div className="nav-inner">
        <a className="nav-logo" href="#top" onClick={goHome}>
          <img
            src={`${import.meta.env.BASE_URL}assets/images/music-galaxy-logo.png`}
            alt="Music Galaxy"
            height="44"
          />
          <span className="logo-text">
            Music<span className="logo-accent">Galaxy</span>
          </span>
        </a>

        <div className="nav-search">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            type="text"
            placeholder="Search songs, artists…"
            id="searchInput"
            aria-label="Search songs or artists"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            className={`search-clear-btn ${hasSearch ? "visible" : ""}`}
            type="button"
            aria-label="Clear search"
            onClick={() => setSearchQuery("")}
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <ul className="nav-links">
          <li>
            <a
              href="#mainGrid"
              className="nav-link-item active"
              onClick={goHome}
            >
              <i className="fa-solid fa-house" />
              <span>Home</span>
            </a>
          </li>
          <li>
            <a
              href="#install"
              className="nav-link-item"
              onClick={handleInstallClick}
            >
              <i className="fa-solid fa-download" />
              <span>Install</span>
            </a>
          </li>
          <li>
            <a
              href="#signin"
              className="nav-link-item"
              onClick={(e) => openAuthModal("signin", e)}
            >
              {user?.picture ? (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="nav-avatar"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <i
                  className={`fa-solid ${
                    user?.name ? "fa-user-astronaut" : "fa-right-to-bracket"
                  }`}
                />
              )}
              <span>{user?.name || "Sign In"}</span>
            </a>
          </li>
          <li>
            {user?.name ? (
              <a
                href="#signout"
                className="nav-signup-btn"
                onClick={(e) => {
                  e.preventDefault();
                  signOutUser();
                }}
              >
                <i className="fa-solid fa-right-from-bracket" />
                <span>Sign Out</span>
              </a>
            ) : (
              <a
                href="#signup"
                className="nav-signup-btn"
                onClick={(e) => openAuthModal("signup", e)}
              >
                <i className="fa-solid fa-user-plus" />
                <span>Sign Up</span>
              </a>
            )}
          </li>
        </ul>

        <button
          className={`nav-hamburger ${mobileMenuOpen ? "open" : ""}`}
          id="navHamburger"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div
        className={`nav-mobile-menu ${mobileMenuOpen ? "open" : ""}`}
        id="navMobileMenu"
      >
        <div className="mobile-menu-search">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            type="text"
            placeholder="Search songs, artists…"
            aria-label="Search songs on mobile"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <a
          href="#mainGrid"
          onClick={(e) => {
            goHome(e);
            closeMenu();
          }}
        >
          <i className="fa-solid fa-house" /> Home
        </a>
        <a
          href="#mainGrid"
          onClick={(e) => {
            e.preventDefault();
            showFavourites();
            closeMenu();
            scrollToMain();
          }}
        >
          <i className="fa-solid fa-heart" /> Favourites
        </a>
        <a
          href="#install"
          onClick={(e) => {
            handleInstallClick(e);
            closeMenu();
          }}
        >
          <i className="fa-solid fa-download" /> Install App
        </a>
        <a
          href="#signin"
          onClick={(e) => {
            openAuthModal("signin", e);
            closeMenu();
          }}
        >
          {user?.picture ? (
            <img
              src={user.picture}
              alt={user.name}
              className="nav-avatar"
              referrerPolicy="no-referrer"
            />
          ) : (
            <i
              className={`fa-solid ${
                user?.name ? "fa-user-astronaut" : "fa-right-to-bracket"
              }`}
            />
          )}{" "}
          {user?.name || "Sign In"}
        </a>
        {user?.name ? (
          <a
            href="#signout"
            onClick={(e) => {
              e.preventDefault();
              signOutUser();
              closeMenu();
            }}
          >
            <i className="fa-solid fa-right-from-bracket" /> Sign Out
          </a>
        ) : (
          <a
            href="#signup"
            onClick={(e) => {
              openAuthModal("signup", e);
              closeMenu();
            }}
          >
            <i className="fa-solid fa-user-plus" /> Sign Up
          </a>
        )}
      </div>
    </nav>
  );
}
