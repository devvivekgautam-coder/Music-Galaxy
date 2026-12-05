import {
  Clock,
  Disc3,
  Heart,
  Home,
  Library,
  ListMusic,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useGalaxy } from "../context/GalaxyContext";

export default function LeftSidebar() {
  const {
    route,
    navigate,
    albums,
    playlists,
    favourites,
    recentlyPlayedSongs,
    getTrackById,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    setIsCreatePlOpen,
    deletePlaylist,
  } = useGalaxy();

  const isRoute = (page, id = null) =>
    route.page === page && (id === null || String(route.id) === String(id));

  return (
    <aside
      className={`sp-left-sidebar ${isSidebarCollapsed ? "collapsed" : ""}`}
      aria-label="Main navigation"
    >
      <div className="sp-sidebar-card sp-brand-card">
        <div className="sp-brand-row">
          <button
            type="button"
            className="sp-brand-btn"
            onClick={() => navigate("/")}
            title="Music Galaxy Home"
          >
            <img
              src={`${import.meta.env.BASE_URL}assets/images/music-galaxy-logo.png`}
              alt="Music Galaxy"
              className="sp-brand-logo"
            />
            {!isSidebarCollapsed && (
              <span className="sp-brand-name">
                Music<span className="sp-brand-accent">Galaxy</span>
              </span>
            )}
          </button>

          <button
            type="button"
            className="sp-icon-subtle"
            aria-label={
              isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
        </div>

        <nav className="sp-nav-list">
          <button
            type="button"
            className={`sp-nav-item ${isRoute("home") ? "active" : ""}`}
            onClick={() => navigate("/")}
            title="Home"
          >
            <Home size={20} />
            {!isSidebarCollapsed && <span>Home</span>}
          </button>
          <button
            type="button"
            className={`sp-nav-item ${isRoute("search") ? "active" : ""}`}
            onClick={() => navigate("/search")}
            title="Search"
          >
            <Search size={20} />
            {!isSidebarCollapsed && <span>Search</span>}
          </button>
          <button
            type="button"
            className={`sp-nav-item ${isRoute("library") ? "active" : ""}`}
            onClick={() => navigate("/library")}
            title="Your Library"
          >
            <Library size={20} />
            {!isSidebarCollapsed && <span>Your Library</span>}
          </button>
        </nav>
      </div>

      <div className="sp-sidebar-card sp-library-card">
        <div className="sp-library-header">
          <button
            type="button"
            className="sp-library-title-btn"
            onClick={() => navigate("/library")}
            title="Open Your Library"
          >
            <ListMusic size={18} />
            {!isSidebarCollapsed && <span>Playlists &amp; Library</span>}
          </button>
          <button
            type="button"
            className="sp-icon-subtle"
            title="Create playlist"
            aria-label="Create playlist"
            onClick={() => setIsCreatePlOpen(true)}
          >
            <Plus size={18} />
          </button>
        </div>

        <div className="sp-sidebar-scroll">
          <button
            type="button"
            className={`sp-lib-row ${isRoute("playlist", "liked") ? "active" : ""}`}
            onClick={() => navigate("/liked")}
            title="Liked Songs"
          >
            <div className="sp-lib-thumb sp-thumb-liked">
              <Heart size={16} fill="currentColor" />
            </div>
            {!isSidebarCollapsed && (
              <div className="sp-lib-meta">
                <span className="sp-lib-name">Liked Songs</span>
                <span className="sp-lib-sub">
                  Playlist • {favourites.length} songs
                </span>
              </div>
            )}
          </button>

          <button
            type="button"
            className={`sp-lib-row ${isRoute("playlist", "recent") ? "active" : ""}`}
            onClick={() => navigate("/recent")}
            title="Recently Played"
          >
            <div className="sp-lib-thumb sp-thumb-recent">
              <Clock size={16} />
            </div>
            {!isSidebarCollapsed && (
              <div className="sp-lib-meta">
                <span className="sp-lib-name">Recently Played</span>
                <span className="sp-lib-sub">
                  History • {recentlyPlayedSongs.length} tracks
                </span>
              </div>
            )}
          </button>

          {!isSidebarCollapsed && (
            <div className="sp-sidebar-section-label">Your Playlists</div>
          )}

          {playlists.length === 0 && !isSidebarCollapsed && (
            <button
              type="button"
              className="sp-create-pl-promo"
              onClick={() => setIsCreatePlOpen(true)}
            >
              <Plus size={16} />
              <span>Create your first playlist</span>
            </button>
          )}

          {playlists.map((pl) => {
            const firstSong = pl.songs
              .map((id) => getTrackById(id))
              .find(Boolean);
            return (
              <div
                key={pl.id}
                className={`sp-lib-row ${
                  isRoute("playlist", pl.id) ? "active" : ""
                }`}
                role="button"
                tabIndex={0}
                title={pl.name}
                onClick={() => navigate(`/playlist/${pl.id}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(`/playlist/${pl.id}`);
                  }
                }}
              >
                <div className="sp-lib-thumb">
                  {firstSong ? (
                    <img
                      src={firstSong.cover || firstSong.artwork}
                      alt={pl.name}
                    />
                  ) : (
                    <ListMusic size={16} />
                  )}
                </div>
                {!isSidebarCollapsed && (
                  <>
                    <div className="sp-lib-meta">
                      <span className="sp-lib-name">{pl.name}</span>
                      <span className="sp-lib-sub">
                        Playlist • {pl.songs.length} songs
                      </span>
                    </div>
                    <button
                      type="button"
                      className="sp-lib-del"
                      aria-label={`Delete ${pl.name}`}
                      title="Delete playlist"
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePlaylist(pl.id);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            );
          })}

          {!isSidebarCollapsed && (
            <div className="sp-sidebar-section-label">Your Albums</div>
          )}

          {albums.map((alb) => (
            <button
              key={alb.id}
              type="button"
              className={`sp-lib-row ${isRoute("album", alb.id) ? "active" : ""}`}
              onClick={() => navigate(`/album/${alb.id}`)}
              title={`${alb.title} — ${alb.artist}`}
            >
              <div className="sp-lib-thumb">
                <img src={alb.cover} alt={alb.title} />
              </div>
              {!isSidebarCollapsed && (
                <div className="sp-lib-meta">
                  <span className="sp-lib-name">{alb.title}</span>
                  <span className="sp-lib-sub">Album • {alb.artist}</span>
                </div>
              )}
            </button>
          ))}
        </div>

        {isSidebarCollapsed && (
          <button
            type="button"
            className="sp-lib-row sp-collapsed-album-link"
            onClick={() => navigate("/library")}
            title="All Albums"
          >
            <div className="sp-lib-thumb">
              <Disc3 size={16} />
            </div>
          </button>
        )}
      </div>
    </aside>
  );
}
