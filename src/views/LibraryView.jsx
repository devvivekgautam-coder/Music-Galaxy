import {
  Clock,
  Heart,
  LayoutGrid,
  List,
  ListMusic,
  Play,
  Plus,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useGalaxy } from "../context/GalaxyContext";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "playlists", label: "Playlists" },
  { id: "liked", label: "Liked Songs" },
  { id: "albums", label: "Albums" },
  { id: "artists", label: "Artists" },
  { id: "recent", label: "Recently Played" },
];

export default function LibraryView() {
  const {
    songs,
    albums,
    artists,
    playlists,
    curatedPlaylists,
    trendingState,
    favourites,
    recentlyPlayedSongs,
    getTrackById,
    setIsCreatePlOpen,
    playTrackList,
    navigate,
  } = useGalaxy();

  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [viewMode, setViewMode] = useState("grid");
  const [libQuery, setLibQuery] = useState("");

  const items = useMemo(() => {
    const out = [];

    if (filter === "all" || filter === "liked" || filter === "playlists") {
      out.push({
        key: "liked",
        title: "Liked Songs",
        subtitle: `Playlist • ${favourites.length} songs`,
        count: favourites.length,
        isLiked: true,
        covers: favourites
          .map((id) => getTrackById(id)?.cover)
          .filter(Boolean)
          .slice(0, 4),
        onOpen: () => navigate("/liked"),
        onPlay: () => {
          const list = favourites
            .map((id) => getTrackById(id))
            .filter(Boolean);
          playTrackList(list, 0);
        },
      });
    }

    if (filter === "all" || filter === "recent") {
      out.push({
        key: "recent",
        title: "Recently Played",
        subtitle: `History • ${recentlyPlayedSongs.length} tracks`,
        count: recentlyPlayedSongs.length,
        isRecent: true,
        covers: recentlyPlayedSongs.map((s) => s.cover || s.artwork).slice(0, 4),
        onOpen: () => navigate("/recent"),
        onPlay: () => playTrackList(recentlyPlayedSongs, 0),
      });
    }

    if (filter === "all" || filter === "playlists") {
      playlists.forEach((pl) => {
        const plSongs = pl.songs
          .map((sid) => getTrackById(sid))
          .filter(Boolean);
        out.push({
          key: `pl-${pl.id}`,
          title: pl.name,
          subtitle: `Custom Playlist • ${plSongs.length} songs`,
          count: plSongs.length,
          covers: plSongs.map((s) => s.cover || s.artwork).slice(0, 4),
          onOpen: () => navigate(`/playlist/${pl.id}`),
          onPlay: () => playTrackList(plSongs, 0),
        });
      });

      curatedPlaylists.forEach((pl) => {
        const plSongs = pl.songIds
          .map((sid) => songs.find((s) => s.id === sid))
          .filter(Boolean);
        out.push({
          key: `cur-${pl.id}`,
          title: pl.title,
          subtitle: `${pl.creator} • ${plSongs.length} songs`,
          count: plSongs.length,
          covers: [pl.cover],
          onOpen: () => navigate(`/playlist/${pl.id}`),
          onPlay: () => playTrackList(plSongs, 0),
        });
      });
    }

    if (filter === "all" || filter === "albums") {
      albums.forEach((alb) => {
        out.push({
          key: `alb-${alb.id}`,
          title: alb.title,
          subtitle: `Album • ${alb.artist} • ${alb.songs.length} songs`,
          count: alb.songs.length,
          covers: [alb.cover],
          onOpen: () => navigate(`/album/${alb.id}`),
          onPlay: () => playTrackList(alb.songs, 0),
        });
      });
    }

    if (filter === "all" || filter === "artists") {
      trendingState.trendingArtists.slice(0, 12).forEach((art) => {
        out.push({
          key: `ytm-art-${art.id}`,
          title: art.name,
          subtitle: art.subscribers
            ? `Trending Artist • ${art.subscribers}`
            : "Trending Artist",
          count: 1,
          isCircular: true,
          covers: [art.cover],
          onOpen: () => navigate(`/artist/${art.id}`),
          onPlay: () => navigate(`/artist/${art.id}`),
        });
      });

      artists.forEach((art) => {
        out.push({
          key: `art-${art.id}`,
          title: art.name,
          subtitle: `Artist • ${art.songs.length} tracks`,
          count: art.songs.length,
          isCircular: true,
          covers: [art.cover],
          onOpen: () => navigate(`/artist/${art.id}`),
          onPlay: () => playTrackList(art.songs, 0),
        });
      });
    }

    const q = libQuery.trim().toLowerCase();
    const filtered = q
      ? out.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q)
        )
      : out;

    if (sortBy === "alpha") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === "count") {
      return [...filtered].sort((a, b) => b.count - a.count);
    }
    return filtered;
  }, [
    albums,
    artists,
    curatedPlaylists,
    favourites,
    filter,
    getTrackById,
    libQuery,
    navigate,
    playTrackList,
    playlists,
    recentlyPlayedSongs,
    songs,
    sortBy,
    trendingState.trendingArtists,
  ]);

  return (
    <div className="sp-page sp-library-page">
      <div className="sp-lib-top">
        <div>
          <h1>Your Library</h1>
          <p>
            Playlists, liked songs, trending artists, albums, and recent history
          </p>
        </div>
        <button
          type="button"
          className="sp-pill-btn sp-pill-green"
          onClick={() => setIsCreatePlOpen(true)}
        >
          <Plus size={16} />
          <span>Create Playlist</span>
        </button>
      </div>

      <div className="sp-lib-controls">
        <div className="sp-chip-row">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`sp-filter-pill ${filter === f.id ? "active" : ""}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="sp-lib-tools">
          <div className="sp-lib-search">
            <Search size={15} />
            <input
              type="text"
              placeholder="Filter library…"
              aria-label="Search within library"
              value={libQuery}
              onChange={(e) => setLibQuery(e.target.value)}
            />
          </div>

          <select
            className="sp-sort-select"
            aria-label="Sort library"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="recent">Recently Added</option>
            <option value="alpha">Alphabetical</option>
            <option value="count">Most Tracks</option>
          </select>

          <div className="sp-view-toggle">
            <button
              type="button"
              className={viewMode === "grid" ? "active" : ""}
              aria-label="Grid view"
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              className={viewMode === "list" ? "active" : ""}
              aria-label="List view"
              onClick={() => setViewMode("list")}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="sp-empty-state">
          <h3>Nothing matches your library filter</h3>
          <p>Try clearing the search box or create a new playlist.</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="sp-lib-grid">
          {items.map((item) => (
            <div
              key={item.key}
              className="sp-media-card"
              role="button"
              tabIndex={0}
              onClick={item.onOpen}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  item.onOpen();
                }
              }}
            >
              <div
                className={`sp-media-art-wrap ${
                  item.isCircular ? "circular" : ""
                }`}
              >
                {item.isLiked && item.covers.length === 0 ? (
                  <div className="sp-art-placeholder liked">
                    <Heart size={42} fill="currentColor" />
                  </div>
                ) : item.isRecent && item.covers.length === 0 ? (
                  <div className="sp-art-placeholder recent">
                    <Clock size={42} />
                  </div>
                ) : item.covers.length === 4 ? (
                  <div className="sp-collage-grid">
                    {item.covers.map((c, idx) => (
                      <img key={idx} src={c} alt="" loading="lazy" />
                    ))}
                  </div>
                ) : item.covers.length > 0 ? (
                  <img src={item.covers[0]} alt={item.title} loading="lazy" />
                ) : (
                  <div className="sp-art-placeholder">
                    <ListMusic size={42} />
                  </div>
                )}

                <button
                  type="button"
                  className="sp-card-play-btn"
                  aria-label={`Play ${item.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    item.onPlay();
                  }}
                >
                  <Play size={20} fill="currentColor" style={{ marginLeft: 2 }} />
                </button>
              </div>
              <h4 className="sp-card-title">{item.title}</h4>
              <p className="sp-card-subtitle">{item.subtitle}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="sp-lib-list">
          {items.map((item) => (
            <div
              key={item.key}
              className="sp-lib-list-row"
              role="button"
              tabIndex={0}
              onClick={item.onOpen}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  item.onOpen();
                }
              }}
            >
              <div
                className={`sp-lib-list-art ${
                  item.isCircular ? "circular" : ""
                }`}
              >
                {item.isLiked && item.covers.length === 0 ? (
                  <div className="sp-art-placeholder liked">
                    <Heart size={20} fill="currentColor" />
                  </div>
                ) : item.isRecent && item.covers.length === 0 ? (
                  <div className="sp-art-placeholder recent">
                    <Clock size={20} />
                  </div>
                ) : item.covers.length > 0 ? (
                  <img src={item.covers[0]} alt={item.title} loading="lazy" decoding="async" />
                ) : (
                  <div className="sp-art-placeholder">
                    <ListMusic size={20} />
                  </div>
                )}
              </div>
              <div className="sp-lib-list-meta">
                <h4>{item.title}</h4>
                <p>{item.subtitle}</p>
              </div>
              <button
                type="button"
                className="sp-circle-play-sm"
                aria-label={`Play ${item.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  item.onPlay();
                }}
              >
                <Play size={15} fill="currentColor" style={{ marginLeft: 1 }} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
