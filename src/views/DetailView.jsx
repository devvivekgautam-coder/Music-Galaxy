import {
  AlertCircle,
  Clock,
  Heart,
  ListMusic,
  Play,
  RefreshCw,
  Share2,
  Shuffle,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { slugify } from "../data/songs";
import { formatTotalDuration, useGalaxy } from "../context/GalaxyContext";
import { hasYtMusicApiKey } from "../services/ytMusic/ytMusicClient";
import {
  getYtMusicAlbum,
  searchYtMusic,
} from "../services/ytMusic/ytMusicService";
import TrackList from "../components/TrackList";

export default function DetailView() {
  const {
    route,
    songs,
    albums,
    categories,
    curatedPlaylists,
    playlists,
    likedSongsList,
    recentlyPlayedSongs,
    savedAlbums,
    likedCurated,
    songDurations,
    getTrackById,
    registerTracks,
    user,
    playTrackList,
    toggleSavedAlbum,
    toggleLikedCurated,
    deletePlaylist,
    shareCurrentView,
    navigate,
  } = useGalaxy();

  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteError, setRemoteError] = useState(null);
  const [ytmAlbum, setYtmAlbum] = useState(null);
  const [ytmGenreTracks, setYtmGenreTracks] = useState([]);
  const [retryTick, setRetryTick] = useState(0);

  const isYtmAlbum =
    route.page === "album" && String(route.id || "").startsWith("ytm-album:");
  const isGenrePage = route.page === "genre";

  useEffect(() => {
    if (!isYtmAlbum && !isGenrePage) {
      setRemoteLoading(false);
      setRemoteError(null);
      setYtmAlbum(null);
      setYtmGenreTracks([]);
      return;
    }

    if (!hasYtMusicApiKey()) {
      setRemoteLoading(false);
      return;
    }

    const controller = new AbortController();

    if (isYtmAlbum) {
      const browseId = String(route.id).replace(/^ytm-album:/, "");
      setRemoteLoading(true);
      setRemoteError(null);
      (async () => {
        try {
          const alb = await getYtMusicAlbum(browseId, {
            signal: controller.signal,
          });
          if (controller.signal.aborted) return;
          if (alb?.tracks?.length) registerTracks(alb.tracks);
          setYtmAlbum(alb);
        } catch (err) {
          if (err?.name !== "AbortError") {
            setRemoteError(err?.message || "Failed to load album.");
          }
        } finally {
          if (!controller.signal.aborted) setRemoteLoading(false);
        }
      })();
      return () => controller.abort();
    }

    if (isGenrePage) {
      const cat = categories.find((c) => c.id === route.id);
      if (!cat) return;
      setRemoteLoading(true);
      setRemoteError(null);
      (async () => {
        try {
          const res = await searchYtMusic({
            query: `${cat.label} top songs`,
            lang: "en",
            limit: 20,
            signal: controller.signal,
          });
          if (controller.signal.aborted) return;
          registerTracks(res.allTracks);
          setYtmGenreTracks(res.allTracks);
        } catch (err) {
          if (err?.name !== "AbortError") {
            setRemoteError(err?.message || "Failed to load genre songs.");
          }
        } finally {
          if (!controller.signal.aborted) setRemoteLoading(false);
        }
      })();
      return () => controller.abort();
    }
  }, [categories, isGenrePage, isYtmAlbum, registerTracks, retryTick, route.id]);

  let badge = "PLAYLIST";
  let title = "Collection";
  let description = "";
  let creator = "Music Galaxy";
  let creatorLink = null;
  let accent = "#1DB954";
  let tracks = [];
  let explicitCover = null;
  let customPlaylistId = null;
  let isSaved = false;
  let onToggleSave = null;
  let placeholderType = "playlist";

  if (route.page === "playlist" && route.kind === "liked") {
    badge = "PLAYLIST";
    title = "Liked Songs";
    description = "Every track you have saved with a heart across Music Galaxy.";
    creator = user?.name || "You";
    accent = "#5B3FE6";
    tracks = likedSongsList;
    placeholderType = "liked";
  } else if (route.page === "playlist" && route.kind === "recent") {
    badge = "HISTORY";
    title = "Recently Played";
    description = "Tracks you listened to recently in this browser.";
    creator = user?.name || "You";
    accent = "#0EA5E9";
    tracks = recentlyPlayedSongs;
    placeholderType = "recent";
  } else if (route.page === "playlist") {
    const custom = playlists.find((p) => String(p.id) === String(route.id));
    if (custom) {
      badge = "CUSTOM PLAYLIST";
      title = custom.name;
      description = "Your custom Music Galaxy playlist.";
      creator = user?.name || "You";
      accent = "#1DB954";
      tracks = custom.songs.map((sid) => getTrackById(sid)).filter(Boolean);
      customPlaylistId = custom.id;
    } else {
      const curated = curatedPlaylists.find((p) => p.id === route.id);
      if (curated) {
        badge = "PLAYLIST";
        title = curated.title;
        description = curated.description;
        creator = curated.creator;
        accent = curated.accent;
        tracks = curated.songIds
          .map((sid) => songs.find((s) => s.id === sid))
          .filter(Boolean);
        isSaved = likedCurated.includes(curated.id);
        onToggleSave = () => toggleLikedCurated(curated.id);
      }
    }
  } else if (isYtmAlbum) {
    badge = "ALBUM";
    title = ytmAlbum?.title || "Album";
    description = ytmAlbum?.description || "";
    creator = ytmAlbum?.artist || "YouTube Music";
    if (ytmAlbum?.artists?.[0]?.id) {
      creatorLink = `/artist/ytm-artist:${ytmAlbum.artists[0].id}`;
    }
    explicitCover = ytmAlbum?.cover || null;
    tracks = ytmAlbum?.tracks || [];
  } else if (route.page === "album") {
    const alb = albums.find((a) => a.id === route.id);
    if (alb) {
      badge = "ALBUM";
      title = alb.title;
      description = `${alb.year} release featuring ${alb.artist}.`;
      creator = alb.artist;
      creatorLink = `/artist/${slugify(alb.artist)}`;
      accent = alb.accent;
      tracks = alb.songs;
      isSaved = savedAlbums.includes(alb.id);
      onToggleSave = () => toggleSavedAlbum(alb.id);
    }
  } else if (route.page === "genre") {
    const cat = categories.find((c) => c.id === route.id);
    if (cat) {
      badge = "GENRE & MOOD";
      title = cat.label;
      description = `Popular ${cat.label} songs across YouTube Music & local catalog.`;
      creator = "Music Galaxy";
      accent = cat.color;
      const needle = cat.label.toLowerCase();
      const localMatches = songs.filter(
        (s) =>
          s.genre.toLowerCase() === needle || s.mood.toLowerCase() === needle
      );
      tracks = [...ytmGenreTracks, ...localMatches];
    }
  }

  const covers = explicitCover
    ? [explicitCover]
    : tracks.slice(0, 4).map((t) => t.cover || t.artwork);
  const totalDurLabel =
    ytmAlbum?.durationText ||
    formatTotalDuration(tracks.map((t) => songDurations[t.id] || t.duration));

  return (
    <div className="sp-page sp-detail-page">
      <div
        className="sp-detail-hero"
        style={{
          background: `linear-gradient(180deg, ${accent}55 0%, rgba(18, 18, 18, 0.95) 100%)`,
        }}
      >
        <div className="sp-detail-cover">
          {covers.length === 4 ? (
            <div className="sp-collage-grid">
              {covers.map((c, idx) => (
                <img key={idx} src={c} alt="" />
              ))}
            </div>
          ) : covers.length > 0 ? (
            <img src={covers[0]} alt={title} />
          ) : placeholderType === "liked" ? (
            <div className="sp-art-placeholder liked">
              <Heart size={64} fill="currentColor" />
            </div>
          ) : placeholderType === "recent" ? (
            <div className="sp-art-placeholder recent">
              <Clock size={64} />
            </div>
          ) : (
            <div className="sp-art-placeholder">
              <ListMusic size={64} />
            </div>
          )}
        </div>

        <div className="sp-detail-meta">
          <span className="sp-detail-badge">{badge}</span>
          <h1>{title}</h1>
          {description && <p className="sp-detail-desc">{description}</p>}
          <div className="sp-detail-stats">
            {creatorLink ? (
              <button
                type="button"
                className="sp-detail-creator-link"
                onClick={() => navigate(creatorLink)}
              >
                {creator}
              </button>
            ) : (
              <strong>{creator}</strong>
            )}
            {ytmAlbum?.year && (
              <>
                <span>•</span>
                <span>{ytmAlbum.year}</span>
              </>
            )}
            <span>•</span>
            <span>
              {tracks.length} {tracks.length === 1 ? "song" : "songs"}
            </span>
            {totalDurLabel && (
              <>
                <span>•</span>
                <span>{totalDurLabel}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="sp-detail-actions">
        <button
          type="button"
          className="sp-big-play-btn"
          aria-label="Play All"
          onClick={() => playTrackList(tracks, 0)}
        >
          <Play size={24} fill="currentColor" style={{ marginLeft: 2 }} />
        </button>

        <button
          type="button"
          className="sp-action-icon-btn"
          title="Shuffle Play"
          aria-label="Shuffle Play"
          onClick={() => playTrackList(tracks, 0, true)}
        >
          <Shuffle size={22} />
        </button>

        {onToggleSave && (
          <button
            type="button"
            className={`sp-action-icon-btn ${isSaved ? "liked" : ""}`}
            title={isSaved ? "Remove from Library" : "Save to Library"}
            aria-label="Save collection"
            onClick={onToggleSave}
          >
            <Heart size={22} fill={isSaved ? "currentColor" : "none"} />
          </button>
        )}

        <button
          type="button"
          className="sp-action-icon-btn"
          title="Share"
          aria-label="Share"
          onClick={() => shareCurrentView(title)}
        >
          <Share2 size={20} />
        </button>

        {customPlaylistId && (
          <button
            type="button"
            className="sp-action-icon-btn danger"
            title="Delete Playlist"
            aria-label="Delete Playlist"
            onClick={() => deletePlaylist(customPlaylistId)}
          >
            <Trash2 size={20} />
          </button>
        )}
      </div>

      {remoteLoading ? (
        <div className="sp-search-skeletons">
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
      ) : remoteError && tracks.length === 0 ? (
        <div className="sp-api-banner" role="alert">
          <div className="sp-api-banner-msg">
            <AlertCircle size={18} />
            <span>{remoteError}</span>
          </div>
          <button
            type="button"
            className="sp-pill-btn sp-pill-dark"
            onClick={() => setRetryTick((t) => t + 1)}
          >
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      ) : tracks.length === 0 ? (
        <div className="sp-empty-state">
          <h3>No tracks here yet</h3>
          <p>
            Click the + button or Heart icon on any song to add it to your
            collection.
          </p>
          <button
            type="button"
            className="sp-pill-btn sp-pill-white"
            onClick={() => navigate("/")}
          >
            Browse Home
          </button>
        </div>
      ) : (
        <TrackList
          tracks={tracks}
          showAlbum={route.page !== "album"}
          customPlaylistId={customPlaylistId}
        />
      )}
    </div>
  );
}
