import { Home, Library, Search, User } from "lucide-react";
import { useGalaxy } from "../context/GalaxyContext";

export default function MobileBottomNav() {
  const { route, navigate } = useGalaxy();

  const isHome = route.page === "home";
  const isSearch = route.page === "search";
  const isLibrary =
    route.page === "library" ||
    route.page === "playlist" ||
    route.page === "album";
  const isProfile = route.page === "profile";

  return (
    <nav className="sp-mobile-nav" aria-label="Mobile navigation">
      <button
        type="button"
        className={`sp-mobile-nav-btn ${isHome ? "active" : ""}`}
        aria-current={isHome ? "page" : undefined}
        onClick={() => navigate("/")}
      >
        <Home size={20} />
        <span>Home</span>
      </button>

      <button
        type="button"
        className={`sp-mobile-nav-btn ${isSearch ? "active" : ""}`}
        aria-current={isSearch ? "page" : undefined}
        onClick={() => navigate("/search")}
      >
        <Search size={20} />
        <span>Search</span>
      </button>

      <button
        type="button"
        className={`sp-mobile-nav-btn ${isLibrary ? "active" : ""}`}
        aria-current={isLibrary ? "page" : undefined}
        onClick={() => navigate("/library")}
      >
        <Library size={20} />
        <span>Library</span>
      </button>

      <button
        type="button"
        className={`sp-mobile-nav-btn ${isProfile ? "active" : ""}`}
        aria-current={isProfile ? "page" : undefined}
        onClick={() => navigate("/profile")}
      >
        <User size={20} />
        <span>Profile</span>
      </button>
    </nav>
  );
}
