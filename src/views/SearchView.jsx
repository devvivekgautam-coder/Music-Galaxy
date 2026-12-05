import {
  AlertCircle,
  Play,
  RefreshCw,
  Search,
  TrendingUp,
  Tv,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { formatTime, useGalaxy } from "../context/GalaxyContext";
import { useYtMusicSearch } from "../hooks/useYtMusicSearch";
import MediaCard from "../components/MediaCard";
import TrackList from "../components/TrackList";

const YOUTUBE_SUGGESTIONS = [
  "Tum Hi Ho Arijit Singh",
  "Lollipop Lagelu Pawan Singh",
  "Kesariya Arijit Singh",
  "Shape of You Ed Sheeran",
  "Punjabi romantic songs",
  "Bhojpuri trending songs",
  "Bollywood party hits",
];

export default function SearchView() {
  const {
    songs: localSongs,
    categories,
    searchQuery,
    setSearchQuery,
    recentSearches,
    recordSearchTerm,
    removeRecentSearch,
    clearRecentSearches,
    registerTracks,
    playSong,
    navigate,
  } = useGalaxy();

  const [provider, setProvider] = useState("youtube"); // 'youtube' | 'local'
  const [lang, setLang] = useState("en");
  const [resultFilter, setResultFilter] = useState("all"); // 'all' | 'songs' | 'videos'

  const ytmSearch = useYtMusicSearch(searchQuery, {
    enabled: provider === "youtube",
    lang,
    registerTracks,
  });

  const localMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return localSongs.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        s.album.toLowerCase().includes(q) ||
        s.genre.toLowerCase().includes(q)
    );
  }, [localSongs, searchQuery]);

  const applySearch = (term) => {
    setSearchQuery(term);
    recordSearchTerm(term);
  };

  const hasQuery = searchQuery.trim().length > 0;

  const displayedYoutubeTracks = useMemo(() => {
    if (resultFilter === "songs") return ytmSearch.songs;
    if (resultFilter === "videos") return ytmSearch.videos;
    return ytmSearch.allTracks;
  }, [resultFilter, ytmSearch.allTracks, ytmSearch.songs, ytmSearch.videos]);

  const activeTracks =
    provider === "youtube" ? displayedYoutubeTracks : localMatches;
  const topTrack = activeTracks[0] || null;

  return (
    <div className="sp-page sp-search-page">
      <div className="sp-search-hero">
        <div className="sp-large-search">
          <Search size={20} />
          <input
            type="text"
            placeholder={
              provider === "youtube"
                ? "Search Bollywood, Bhojpuri, Punjabi, Hollywood, English Pop…"
                : "Search local Desi & Bhojpuri catalog…"
            }
            aria-label="Search songs, artists, albums"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searchQuery.trim()) {
                recordSearchTerm(searchQuery);
              }
            }}
          />
          {searchQuery && (
            <button
              type="button"
              className="sp-icon-subtle"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="sp-search-controls-row">
          <div className="sp-provider-tabs" role="tablist" aria-label="Search source">
            <button
              type="button"
              role="tab"
              aria-selected={provider === "youtube"}
              className={`sp-filter-pill ${
                provider === "youtube" ? "active" : ""
              }`}
              onClick={() => setProvider("youtube")}
            >
              YouTube Music
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={provider === "local"}
              className={`sp-filter-pill ${
                provider === "local" ? "active" : ""
              }`}
              onClick={() => setProvider("local")}
            >
              Local Catalog ({localSongs.length})
            </button>
          </div>

          {provider === "youtube" && (
            <div className="sp-yt-filters">
              <div className="sp-provider-tabs">
                <button
                  type="button"
                  className={`sp-filter-pill ${
                    resultFilter === "all" ? "active" : ""
                  }`}
                  onClick={() => setResultFilter("all")}
                >
                  All
                </button>
                <button
                  type="button"
                  className={`sp-filter-pill ${
                    resultFilter === "songs" ? "active" : ""
                  }`}
                  onClick={() => setResultFilter("songs")}
                >
                  Songs
                </button>
                <button
                  type="button"
                  className={`sp-filter-pill ${
                    resultFilter === "videos" ? "active" : ""
                  }`}
                  onClick={() => setResultFilter("videos")}
                >
                  Videos
                </button>
              </div>

              <select
                className="sp-sort-select"
                aria-label="Search language"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
              >
                <option value="en">Language: English / Global</option>
                <option value="hi">Language: Hindi</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {hasQuery ? (
        <div className="sp-search-results">
          {provider === "youtube" && ytmSearch.loading ? (
            <div className="sp-search-skeletons">
              <div className="sp-skeleton-banner" />
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="sp-skeleton-track-row">
                  <div className="sp-skeleton-box sp-sk-thumb" />
                  <div className="sp-sk-lines">
                    <div className="sp-skeleton-line" />
                    <div className="sp-skeleton-line short" />
                  </div>
                </div>
              ))}
            </div>
          ) : provider === "youtube" && ytmSearch.error ? (
            <div className="sp-api-banner" role="alert">
              <div className="sp-api-banner-msg">
                <AlertCircle size={18} />
                <span>{ytmSearch.error}</span>
              </div>
              <button
                type="button"
                className="sp-pill-btn sp-pill-dark"
                onClick={ytmSearch.retry}
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          ) : activeTracks.length === 0 &&
            ytmSearch.artists.length === 0 &&
            ytmSearch.albums.length === 0 ? (
            <div className="sp-empty-state">
              <h3>No songs found for &ldquo;{searchQuery.trim()}&rdquo;</h3>
              <p>
                Try another song title, artist name, or switch filter to All.
              </p>
            </div>
          ) : (
            <>
              {topTrack && (
                <div className="sp-search-top-grid">
                  <section className="sp-top-result-wrap">
                    <h2>Top result</h2>
                    <div
                      className="sp-top-result-card"
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        recordSearchTerm(searchQuery);
                        playSong(topTrack, activeTracks);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          recordSearchTerm(searchQuery);
                          playSong(topTrack, activeTracks);
                        }
                      }}
                    >
                      <img
                        src={topTrack.artwork || topTrack.cover}
                        alt={topTrack.title}
                      />
                      <h3>{topTrack.title}</h3>
                      <p>
                        <span>
                          {topTrack.source === "youtube"
                            ? "YouTube Music"
                            : "Catalog"}
                        </span>{" "}
                        • {topTrack.artist}
                        {topTrack.duration
                          ? ` • ${formatTime(topTrack.duration)}`
                          : ""}
                      </p>
                      <button
                        type="button"
                        className="sp-top-result-play"
                        aria-label={`Play ${topTrack.title}`}
                      >
                        <Play
                          size={22}
                          fill="currentColor"
                          style={{ marginLeft: 2 }}
                        />
                      </button>
                    </div>
                  </section>

                  <section className="sp-top-songs-wrap">
                    <div className="sp-section-head">
                      <h2>
                        {provider === "youtube"
                          ? "Songs & Music Videos"
                          : "Catalog Matches"}
                      </h2>
                      {provider === "youtube" && (
                        <span className="sp-youtube-badge">
                          <Tv size={13} /> Official Embed
                        </span>
                      )}
                    </div>
                    <TrackList tracks={activeTracks} showAlbum />
                  </section>
                </div>
              )}

              {provider === "youtube" && ytmSearch.artists.length > 0 && (
                <section className="sp-section">
                  <h2>Artists</h2>
                  <div className="sp-card-row">
                    {ytmSearch.artists.map((artist) => (
                      <MediaCard
                        key={artist.id}
                        title={artist.name}
                        subtitle={
                          artist.subscribers
                            ? `${artist.subscribers} subscribers`
                            : "Artist"
                        }
                        cover={artist.cover}
                        isCircular
                        onClick={() => {
                          recordSearchTerm(artist.name);
                          navigate(`/artist/${artist.id}`);
                        }}
                      />
                    ))}
                  </div>
                </section>
              )}

              {provider === "youtube" && ytmSearch.albums.length > 0 && (
                <section className="sp-section">
                  <h2>Albums</h2>
                  <div className="sp-card-row">
                    {ytmSearch.albums.map((alb) => (
                      <MediaCard
                        key={alb.id}
                        title={alb.title}
                        subtitle={
                          alb.year ? `${alb.year} • ${alb.artist}` : alb.artist
                        }
                        cover={alb.cover}
                        onClick={() => {
                          recordSearchTerm(alb.title);
                          navigate(`/album/${alb.id}`);
                        }}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      ) : (
        <>
          {recentSearches.length > 0 && (
            <section className="sp-section">
              <div className="sp-section-head">
                <h2>Recent searches</h2>
                <button
                  type="button"
                  className="sp-show-all"
                  onClick={clearRecentSearches}
                >
                  Clear all
                </button>
              </div>
              <div className="sp-chip-row">
                {recentSearches.map((term) => (
                  <div key={term} className="sp-search-chip">
                    <button type="button" onClick={() => applySearch(term)}>
                      {term}
                    </button>
                    <button
                      type="button"
                      className="sp-chip-close"
                      aria-label={`Remove ${term}`}
                      onClick={() => removeRecentSearch(term)}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="sp-section">
            <div className="sp-section-head">
              <h2>Popular Music Searches</h2>
            </div>
            <div className="sp-chip-row">
              {YOUTUBE_SUGGESTIONS.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="sp-trending-chip"
                  onClick={() => applySearch(term)}
                >
                  <TrendingUp size={14} />
                  <span>{term}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="sp-section">
            <div className="sp-section-head">
              <h2>Browse all</h2>
            </div>
            <div className="sp-browse-grid">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className="sp-browse-card"
                  style={{ backgroundColor: cat.color }}
                  onClick={() => navigate(`/genre/${cat.id}`)}
                >
                  <span>{cat.label}</span>
                  <img src={cat.cover} alt={cat.label} loading="lazy" />
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
