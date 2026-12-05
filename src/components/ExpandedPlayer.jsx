import {
  AlertCircle,
  ChevronDown,
  Heart,
  ListMusic,
  Loader2,
  Mic2,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { slugify } from "../data/songs";
import { formatTime, useGalaxy } from "../context/GalaxyContext";

export default function ExpandedPlayer() {
  const {
    songs,
    currentSong,
    upNextTracks,
    isPlaying,
    isTrackLoading,
    playbackError,
    currentTime,
    duration,
    progressPct,
    volume,
    isShuffling,
    repeatMode,
    favourites,
    lyricsByVideoId,
    lyricsLoading,
    lyricsError,
    expandedTab,
    openExpandedPlayer,
    closeExpandedPlayer,
    togglePlayPause,
    prevSong,
    nextSong,
    toggleShuffle,
    cycleRepeat,
    startSeeking,
    endSeeking,
    handleSeekInput,
    handleVolumeChange,
    toggleMute,
    toggleCurrentFavourite,
    openAddToPlaylistModal,
    playSong,
    setSearchQuery,
    navigate,
  } = useGalaxy();

  if (!expandedTab) return null;

  const track = currentSong || songs[0];
  const isFav = track ? favourites.includes(track.id) : false;
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const openArtist = (artistName) => {
    closeExpandedPlayer();
    if (track?.source === "youtube") {
      if (track.artistId) {
        navigate(`/artist/${track.artistId}`);
      } else {
        setSearchQuery(artistName);
        navigate("/search");
      }
    } else {
      navigate(`/artist/${slugify(artistName)}`);
    }
  };

  const lyricsEntry =
    track?.source === "youtube" && track?.videoId
      ? lyricsByVideoId[track.videoId]
      : null;

  return (
    <div
      className="sp-expanded-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Expanded Now Playing"
    >
      <div
        className="sp-expanded-bg"
        style={{ backgroundImage: `url(${track.cover || track.artwork})` }}
        aria-hidden="true"
      />
      <div className="sp-expanded-scrim" aria-hidden="true" />

      <div className="sp-expanded-inner">
        <header className="sp-expanded-top">
          <button
            type="button"
            className="sp-circle-btn"
            aria-label="Minimize player"
            onClick={closeExpandedPlayer}
          >
            <ChevronDown size={22} />
          </button>

          <div className="sp-expanded-origin">
            <span>
              {track.source === "youtube"
                ? "STREAMING VIA YOUTUBE MUSIC"
                : "PLAYING FROM ALBUM"}
            </span>
            <strong>{track.album}</strong>
          </div>

          <div className="sp-expanded-tabs">
            <button
              type="button"
              className={expandedTab === "player" ? "active" : ""}
              onClick={() => openExpandedPlayer("player")}
            >
              Player
            </button>
            <button
              type="button"
              className={expandedTab === "lyrics" ? "active" : ""}
              onClick={() => openExpandedPlayer("lyrics")}
            >
              <Mic2 size={14} /> Lyrics
            </button>
            <button
              type="button"
              className={expandedTab === "queue" ? "active" : ""}
              onClick={() => openExpandedPlayer("queue")}
            >
              <ListMusic size={14} /> Up Next
            </button>
          </div>
        </header>

        <div className="sp-expanded-body">
          <div
            className={`sp-expanded-main ${
              expandedTab !== "player" ? "sp-hide-mobile-pane" : ""
            }`}
          >
            <div className="sp-expanded-art-wrap">
              <img src={track.cover || track.artwork} alt={track.title} />
            </div>

            <div className="sp-expanded-meta-row">
              <div>
                <h2>{track.title}</h2>
                <div className="sp-expanded-artists">
                  {(track.artists || [track.artist]).map((artistName, i) => (
                    <span key={`${artistName}-${i}`}>
                      {i > 0 && ", "}
                      <button
                        type="button"
                        className="sp-inline-link"
                        onClick={() => openArtist(artistName)}
                      >
                        {artistName}
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="sp-expanded-quick-actions">
                <button
                  type="button"
                  className={`sp-icon-subtle ${isFav ? "sp-liked" : ""}`}
                  aria-label="Like song"
                  onClick={toggleCurrentFavourite}
                >
                  <Heart size={22} fill={isFav ? "currentColor" : "none"} />
                </button>
                <button
                  type="button"
                  className="sp-icon-subtle"
                  aria-label="Add to playlist"
                  onClick={() => openAddToPlaylistModal(track)}
                >
                  <Plus size={22} />
                </button>
              </div>
            </div>

            {playbackError && (
              <div className="sp-inline-alert" role="alert">
                <AlertCircle size={15} />
                <span>{playbackError}</span>
              </div>
            )}

            <div className="sp-expanded-progress">
              <div className="sp-range-wrap">
                <input
                  type="range"
                  className="sp-range"
                  min="0"
                  max="100"
                  step="0.1"
                  value={progressPct}
                  style={{ "--pct": `${progressPct}%` }}
                  aria-label="Seek audio"
                  onPointerDown={startSeeking}
                  onPointerUp={endSeeking}
                  onPointerCancel={endSeeking}
                  onChange={(e) => handleSeekInput(e.target.value)}
                />
              </div>
              <div className="sp-expanded-times">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            <div className="sp-expanded-controls">
              <button
                type="button"
                className={`sp-pb-btn ${isShuffling ? "active" : ""}`}
                aria-label="Toggle shuffle"
                onClick={toggleShuffle}
              >
                <Shuffle size={20} />
              </button>
              <button
                type="button"
                className="sp-pb-btn"
                aria-label="Previous song"
                onClick={prevSong}
              >
                <SkipBack size={26} fill="currentColor" />
              </button>
              <button
                type="button"
                className="sp-expanded-play-btn"
                aria-label={isPlaying ? "Pause" : "Play"}
                onClick={togglePlayPause}
              >
                {isTrackLoading ? (
                  <Loader2 size={26} className="sp-spin" />
                ) : isPlaying ? (
                  <Pause size={26} fill="currentColor" />
                ) : (
                  <Play size={26} fill="currentColor" style={{ marginLeft: 3 }} />
                )}
              </button>
              <button
                type="button"
                className="sp-pb-btn"
                aria-label="Next song"
                onClick={() => nextSong(true)}
              >
                <SkipForward size={26} fill="currentColor" />
              </button>
              <button
                type="button"
                className={`sp-pb-btn ${repeatMode !== "off" ? "active" : ""}`}
                aria-label="Toggle repeat"
                onClick={cycleRepeat}
              >
                {repeatMode === "one" ? (
                  <Repeat1 size={20} />
                ) : (
                  <Repeat size={20} />
                )}
              </button>
            </div>

            <div className="sp-expanded-volume">
              <button
                type="button"
                className="sp-pb-btn"
                aria-label="Mute"
                onClick={toggleMute}
              >
                <VolumeIcon size={18} />
              </button>
              <div className="sp-range-wrap">
                <input
                  type="range"
                  className="sp-range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  style={{ "--pct": `${volume * 100}%` }}
                  aria-label="Volume"
                  onChange={(e) => handleVolumeChange(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div
            className={`sp-expanded-side ${
              expandedTab === "player" ? "sp-hide-mobile-pane" : ""
            }`}
          >
            {expandedTab === "lyrics" ? (
              <div className="sp-lyrics-box">
                <div className="sp-lyrics-head">
                  <Mic2 size={18} />
                  <h3>Lyrics</h3>
                </div>
                {lyricsLoading ? (
                  <div className="sp-search-skeletons">
                    <div className="sp-skeleton-line" />
                    <div className="sp-skeleton-line" />
                    <div className="sp-skeleton-line short" />
                    <div className="sp-skeleton-line" />
                  </div>
                ) : lyricsError ? (
                  <p className="sp-lyrics-placeholder">{lyricsError}</p>
                ) : lyricsEntry?.lyrics ? (
                  <pre className="sp-lyrics-text">{lyricsEntry.lyrics}</pre>
                ) : (
                  <p className="sp-lyrics-placeholder">
                    Lyrics are not available for <strong>{track.title}</strong>{" "}
                    ({track.artist}).
                  </p>
                )}
                <div className="sp-lyrics-meta">
                  <span>
                    Source:{" "}
                    {track.source === "youtube" ? "YouTube Music" : "Local"}
                  </span>
                  {lyricsEntry?.source && (
                    <span>{lyricsEntry.source}</span>
                  )}
                  <span>Genre: {track.genre || "Music"}</span>
                </div>
              </div>
            ) : (
              <div className="sp-expanded-queue">
                <h3>Up Next</h3>
                <div className="sp-upnext-list">
                  {upNextTracks.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="sp-queue-row"
                      onClick={() => playSong(item)}
                    >
                      <img
                        src={item.cover || item.artwork}
                        alt={item.title}
                      />
                      <div className="sp-queue-meta">
                        <span>{item.title}</span>
                        <small>{item.artist}</small>
                      </div>
                      <Play size={14} className="sp-queue-play" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
