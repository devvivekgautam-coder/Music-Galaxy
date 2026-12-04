import { songs } from "../data/songs";
import { useGalaxy } from "../context/GalaxyContext";

export default function Sidebar() {
  const {
    playlists,
    favourites,
    activeView,
    showAllSongs,
    showTrending,
    showLibrary,
    showFavourites,
    showPlaylist,
    deletePlaylist,
    setIsCreatePlOpen,
  } = useGalaxy();

  return (
    <aside className="mg-sidebar" id="mgSidebar">
      <div className="sidebar-inner">
        <p className="sidebar-cat">NAVIGATE</p>
        <ul className="listMenu">
          <li
            className={activeView.type === "all" ? "active-menu" : ""}
            onClick={showAllSongs}
          >
            <i className="fa-solid fa-house" />
            <span>Home</span>
            <span className="sidebar-badge">{songs.length}</span>
          </li>
          <li
            className={activeView.type === "trending" ? "active-menu" : ""}
            onClick={showTrending}
          >
            <i className="fa-solid fa-fire" />
            <span>Trending</span>
          </li>
          <li
            className={activeView.type === "library" ? "active-menu" : ""}
            onClick={showLibrary}
          >
            <i className="fa-solid fa-music" />
            <span>Library A–Z</span>
          </li>
          <li
            className={activeView.type === "favourites" ? "active-menu" : ""}
            onClick={showFavourites}
          >
            <i className="fa-solid fa-heart" />
            <span>Favourites</span>
            {favourites.length > 0 && (
              <span className="sidebar-badge">{favourites.length}</span>
            )}
          </li>

          <li className="sidebar-hr" aria-hidden="true" />
          <li className="sidebar-cat-label" aria-hidden="true">
            <i className="fa-solid fa-record-vinyl" /> &nbsp;PLAYLISTS
          </li>

          {playlists.map((pl) => (
            <li
              key={pl.id}
              className={`playlist-item ${
                activeView.type === "playlist" && activeView.playlistId === pl.id
                  ? "active-menu"
                  : ""
              }`}
              onClick={() => showPlaylist(pl.id)}
            >
              <i className="fa-solid fa-circle-play" />
              <span className="playlist-name-text">{pl.name}</span>
              <button
                className="pl-del-btn"
                type="button"
                title={`Delete ${pl.name}`}
                aria-label={`Delete playlist ${pl.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  deletePlaylist(pl.id);
                }}
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </li>
          ))}

          <li
            className="create-pl-btn"
            onClick={() => setIsCreatePlOpen(true)}
          >
            <i className="fa-solid fa-plus" /> <span>Create Playlist</span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
