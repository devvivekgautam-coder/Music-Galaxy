import {
  AlertCircle,
  Lock,
  Play,
  RefreshCw,
  Search,
  Shuffle,
  Sparkles,
  Tv,
} from "lucide-react";
import { MOOD_PLAYLISTS } from "../data/songs";
import { formatTime, useGalaxy } from "../context/GalaxyContext";
import MediaCard from "../components/MediaCard";

const POPULAR_DISCOVERY_TAGS = [
  "Bollywood Hits",
  "Bhojpuri Trending",
  "Punjabi Romantic",
  "Hollywood Pop",
  "English Pop",
  "Arijit Singh",
  "Pawan Singh",
];

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 18) return "Good afternoon";
  return "Good evening";
}

function SkeletonRow({ count = 6, circular = false }) {
  return (
    <div className="sp-card-row">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="sp-media-card sp-skeleton-card">
          <div
            className={`sp-media-art-wrap sp-skeleton-box ${
              circular ? "circular" : ""
            }`}
          />
          <div className="sp-skeleton-line" />
          <div className="sp-skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

export default function HomeView() {
  const {
    user,
    songs,
    albums,
    artists: localArtists,
    categories,
    curatedPlaylists,
    trendingState,
    recentlyPlayedSongs,
    favourites,
    getTrackById,
    setSearchQuery,
    currentSongId,
    isPlaying,
    navigate,
    playSong,
    playTrackList,
    shufflePlay,
    openAuthModal,
  } = useGalaxy();

  const greeting = getGreeting();
  const {
    trendingSongs,
    trendingArtists,
    videoCharts,
    languageCharts,
    loading,
    error,
    retry,
  } = trendingState;

  const quickAccess = [
    {
      id: "liked",
      title: "Liked Songs",
      cover: `${import.meta.env.BASE_URL}assets/images/item-2.jpg`,
      onOpen: () => navigate("/liked"),
      onPlay: () => {
        const liked = favourites.map((id) => getTrackById(id)).filter(Boolean);
        playTrackList(liked.length ? liked : songs, 0);
      },
    },
    ...(trendingSongs[0]
      ? [
          {
            id: "ytm-trending-quick",
            title: "India Trending Hits",
            cover: trendingSongs[0].artwork,
            onOpen: () => openQuickSearch("India Trending Songs"),
            onPlay: () => playTrackList(trendingSongs, 0),
          },
        ]
      : []),
    ...curatedPlaylists.slice(0, 4).map((pl) => ({
      id: pl.id,
      title: pl.title,
      cover: pl.cover,
      onOpen: () => navigate(`/playlist/${pl.id}`),
      onPlay: () => {
        const list = pl.songIds
          .map((sid) => songs.find((s) => s.id === sid))
          .filter(Boolean);
        playTrackList(list, 0);
      },
    })),
  ];

  const featuredGenres = categories.filter((c) =>
    ["bhojpuri", "bollywood", "punjabi", "pop", "romantic", "party"].includes(
      c.id
    )
  );

  const openQuickSearch = (term) => {
    setSearchQuery(term);
    navigate("/search");
  };

  return (
    <div className="sp-page sp-home-page">
      <div className="sp-home-ambient" aria-hidden="true" />

      {/* Personalized Greeting + Welcome Banner */}
      <section className="sp-welcome-hero">
        <div className="sp-welcome-copy">
          <div className="sp-welcome-eyebrow">
            <Sparkles size={14} />
            <span>
              {user?.name
                ? `${greeting}, ${user.name}`
                : `${greeting} — Welcome to Music Galaxy`}
            </span>
          </div>
          <h1>YouTube Music Charts, Artists &amp; Desi Hits</h1>
          <p>
            Search and stream Bollywood, Bhojpuri, Punjabi, and International
            songs with full albums, artist profiles, and synced lyrics.
          </p>
          <div className="sp-welcome-actions">
            <button
              type="button"
              className="sp-pill-btn sp-pill-green"
              onClick={() =>
                playTrackList(
                  trendingSongs.length ? trendingSongs : songs,
                  0
                )
              }
            >
              <Play size={16} fill="currentColor" />
              <span>Play Trending</span>
            </button>
            <button
              type="button"
              className="sp-pill-btn sp-pill-dark"
              onClick={() => navigate("/search")}
            >
              <Search size={15} />
              <span>Search YouTube Music</span>
            </button>
            <button
              type="button"
              className="sp-pill-btn sp-pill-dark"
              onClick={shufflePlay}
            >
              <Shuffle size={16} />
              <span>Shuffle</span>
            </button>
            {!user && (
              <button
                type="button"
                className="sp-pill-btn sp-pill-outline"
                onClick={(e) => openAuthModal("signin", e)}
              >
                <Lock size={14} />
                <span>Login to Unlock Playback</span>
              </button>
            )}
          </div>
        </div>
        <div className="sp-welcome-art" aria-hidden="true">
          <img
            src={
              trendingSongs[0]?.artwork ||
              `${import.meta.env.BASE_URL}assets/images/item-1.jpg`
            }
            alt=""
          />
        </div>
      </section>

      {/* Quick Discovery Chips */}
      <section className="sp-section" style={{ marginBottom: 20 }}>
        <div className="sp-chip-row">
          {POPULAR_DISCOVERY_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              className="sp-trending-chip"
              onClick={() => openQuickSearch(tag)}
            >
              <Search size={13} />
              <span>{tag}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Access Cards */}
      <section className="sp-section">
        <div className="sp-quick-grid">
          {quickAccess.map((item) => (
            <div
              key={item.id}
              className="sp-quick-card"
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
              <img src={item.cover} alt={item.title} loading="lazy" decoding="async" />
              <span className="sp-quick-title">{item.title}</span>
              <button
                type="button"
                className="sp-quick-play"
                aria-label={`Play ${item.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  item.onPlay();
                }}
              >
                <Play size={16} fill="currentColor" style={{ marginLeft: 1 }} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Played */}
      {recentlyPlayedSongs.length > 0 && (
        <section className="sp-section">
          <div className="sp-section-head">
            <h2>Recently Played</h2>
            <button
              type="button"
              className="sp-show-all"
              onClick={() => navigate("/recent")}
            >
              Show all
            </button>
          </div>
          <div className="sp-card-row">
            {recentlyPlayedSongs.slice(0, 6).map((song) => (
              <MediaCard
                key={song.id}
                title={song.title}
                subtitle={song.artist}
                cover={song.cover || song.artwork}
                isPlaying={currentSongId === song.id && isPlaying}
                onClick={() => playSong(song, recentlyPlayedSongs)}
                onPlay={() => playSong(song, recentlyPlayedSongs)}
              />
            ))}
          </div>
        </section>
      )}

      {/* API Error Banner */}
      {error && (
        <div className="sp-api-banner" role="alert">
          <div className="sp-api-banner-msg">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="sp-pill-btn sp-pill-dark"
            onClick={retry}
          >
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Trending Songs */}
      {(loading || trendingSongs.length > 0) && (
        <section className="sp-section">
          <div className="sp-section-head">
            <h2>Trending Songs</h2>
            <span className="sp-youtube-badge">
              <Tv size={13} /> YouTube Music
            </span>
          </div>
          {loading ? (
            <SkeletonRow count={6} />
          ) : (
            <div className="sp-card-row">
              {trendingSongs.slice(0, 12).map((track) => (
                <MediaCard
                  key={track.id}
                  title={track.title}
                  subtitle={`${track.artist}${
                    track.duration ? ` • ${formatTime(track.duration)}` : ""
                  }`}
                  cover={track.artwork}
                  isPlaying={currentSongId === track.id && isPlaying}
                  onClick={() => playSong(track, trendingSongs)}
                  onPlay={() => playSong(track, trendingSongs)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Trending Artists (India) */}
      <section className="sp-section">
        <div className="sp-section-head">
          <h2>Top Artists in India</h2>
        </div>
        {loading ? (
          <SkeletonRow count={6} circular />
        ) : (
          <div className="sp-card-row">
            {(trendingArtists.length ? trendingArtists : localArtists)
              .slice(0, 12)
              .map((artist) => (
                <MediaCard
                  key={artist.id}
                  title={artist.name}
                  subtitle={
                    artist.subscribers
                      ? `#${artist.rank || ""} • ${artist.subscribers} subscribers`
                      : `Artist • ${artist.songs?.length || 0} tracks`
                  }
                  cover={artist.cover}
                  isCircular
                  onClick={() => navigate(`/artist/${artist.id}`)}
                  onPlay={
                    artist.songs?.length
                      ? () => playTrackList(artist.songs, 0)
                      : undefined
                  }
                />
              ))}
          </div>
        )}
      </section>

      {/* Regional & Video Charts */}
      {(videoCharts.length > 0 || languageCharts.length > 0) && (
        <section className="sp-section">
          <div className="sp-section-head">
            <h2>India Charts &amp; Regional Hits</h2>
          </div>
          <div className="sp-card-row">
            {[...videoCharts, ...languageCharts].slice(0, 6).map((chart) => (
              <MediaCard
                key={chart.id}
                title={chart.title}
                subtitle="YouTube Music Chart"
                cover={chart.cover}
                onClick={() => openQuickSearch(chart.title)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Local Desi Albums */}
      <section className="sp-section">
        <div className="sp-section-head">
          <h2>Desi &amp; Bhojpuri Albums</h2>
          <button
            type="button"
            className="sp-show-all"
            onClick={() => navigate("/library")}
          >
            Your Library
          </button>
        </div>
        <div className="sp-card-row">
          {albums.map((alb) => (
            <MediaCard
              key={alb.id}
              title={alb.title}
              subtitle={`${alb.year} • ${alb.artist}`}
              cover={alb.cover}
              onClick={() => navigate(`/album/${alb.id}`)}
              onPlay={() => playTrackList(alb.songs, 0)}
            />
          ))}
        </div>
      </section>

      {/* Music by Genre */}
      <section className="sp-section">
        <div className="sp-section-head">
          <h2>Music by Genre</h2>
          <button
            type="button"
            className="sp-show-all"
            onClick={() => navigate("/search")}
          >
            Explore all
          </button>
        </div>
        <div className="sp-genre-strip">
          {featuredGenres.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="sp-genre-card"
              style={{ backgroundColor: cat.color }}
              onClick={() => navigate(`/genre/${cat.id}`)}
            >
              <span>{cat.label}</span>
              <img src={cat.cover} alt={cat.label} loading="lazy" />
            </button>
          ))}
        </div>
      </section>

      {/* Mood Playlists */}
      <section className="sp-section">
        <div className="sp-section-head">
          <h2>Mood &amp; Vibes</h2>
        </div>
        <div className="sp-card-row">
          {MOOD_PLAYLISTS.map((pl) => {
            const plSongs = pl.songIds
              .map((sid) => songs.find((s) => s.id === sid))
              .filter(Boolean);
            return (
              <MediaCard
                key={pl.id}
                title={pl.title}
                subtitle={pl.subtitle}
                cover={pl.cover}
                onClick={() => navigate(`/playlist/${pl.id}`)}
                onPlay={() => playTrackList(plSongs, 0)}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
