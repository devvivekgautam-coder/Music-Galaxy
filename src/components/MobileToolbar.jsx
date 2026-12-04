import { useGalaxy } from "../context/GalaxyContext";

export default function MobileToolbar() {
  const {
    playlists,
    favourites,
    activeView,
    searchQuery,
    setSearchQuery,
    showAllSongs,
    showTrending,
    showLibrary,
    showFavourites,
    showPlaylist,
    deletePlaylist,
    setIsCreatePlOpen,
  } = useGalaxy();

  const hasSearch = searchQuery.trim().length > 0;

  return (
    <div className="mobile-toolbar">
      <div className="mobile-search-bar">
        <i className="fa-solid fa-magnifying-glass" />
        <input
          type="text"
          placeholder="Search songs, artists…"
          id="mobileSearchInput"
          aria-label="Search songs"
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

      <div className="mobile-nav-pills" id="mobileNavPills">
        <button
          type="button"
          className={`mobile-pill ${activeView.type === "all" ? "active" : ""}`}
          onClick={showAllSongs}
        >
          <i className="fa-solid fa-house" /> All
        </button>
        <button
          type="button"
          className={`mobile-pill ${activeView.type === "trending" ? "active" : ""}`}
          onClick={showTrending}
        >
          <i className="fa-solid fa-fire" /> Trending
        </button>
        <button
          type="button"
          className={`mobile-pill ${activeView.type === "library" ? "active" : ""}`}
          onClick={showLibrary}
        >
          <i className="fa-solid fa-music" /> A–Z
        </button>
        <button
          type="button"
          className={`mobile-pill ${activeView.type === "favourites" ? "active" : ""}`}
          onClick={showFavourites}
        >
          <i className="fa-solid fa-heart" /> Favs
          {favourites.length > 0 ? ` (${favourites.length})` : ""}
        </button>

        {playlists.map((pl) => (
          <button
            key={pl.id}
            type="button"
            className={`mobile-pill ${
              activeView.type === "playlist" && activeView.playlistId === pl.id
                ? "active"
                : ""
            }`}
            onClick={() => showPlaylist(pl.id)}
          >
            <i className="fa-solid fa-circle-play" /> {pl.name}
            <span
              className="mobile-pill-del"
              role="button"
              aria-label={`Delete ${pl.name}`}
              onClick={(e) => {
                e.stopPropagation();
                deletePlaylist(pl.id);
              }}
            >
              ×
            </span>
          </button>
        ))}

        <button
          type="button"
          className="mobile-pill create-pill"
          onClick={() => setIsCreatePlOpen(true)}
        >
          <i className="fa-solid fa-plus" /> New Playlist
        </button>
      </div>
    </div>
  );
}
