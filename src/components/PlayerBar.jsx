import {
  Heart,
  ListMusic,
  Loader2,
  Maximize2,
  Mic2,
  MonitorSpeaker,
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
import { useState } from "react";
import { slugify } from "../data/songs";
import { formatTime, useGalaxy } from "../context/GalaxyContext";

export default function PlayerBar() {
  const {
    currentSong,
    hasLoadedSong,
    isPlaying,
    isTrackLoading,
    currentTime,
    duration,
    progressPct,
    volume,
    isShuffling,
    repeatMode,
    favourites,
    isRightPanelOpen,
    rightPanelTab,
    expandedTab,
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
    toggleRightPanel,
    openExpandedPlayer,
    setSearchQuery,
    navigate,
  } = useGalaxy();

  const [deviceOpen, setDeviceOpen] = useState(false);

  const isFav = currentSong ? favourites.includes(currentSong.id) : false;
  const fallbackCover = `${import.meta.env.BASE_URL}assets/images/item-1.jpg`;
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const openArtist = (artistName) => {
    if (currentSong?.source === "youtube") {
      if (currentSong.artistId) {
        navigate(`/artist/${currentSong.artistId}`);
      } else {
        setSearchQuery(artistName);
        navigate("/search");
      }
    } else {
      navigate(`/artist/${slugify(artistName)}`);
    }
  };

  return (
    <footer
      className={`sp-player-bar ${hasLoadedSong ? "has-song" : ""}`}
      role="region"
      aria-label="Music Player"
    >
      <div className="sp-mini-progress" aria-hidden="true">
        <div style={{ width: `${progressPct}%` }} />
      </div>

      {/* LEFT: Track Metadata */}
      <div
        className="sp-pb-left"
        onClick={() => {
          if (window.innerWidth <= 768 && currentSong) {
            openExpandedPlayer("player");
          }
        }}
      >
        <button
          type="button"
          className="sp-pb-thumb-btn"
          aria-label="Expand Now Playing"
          onClick={(e) => {
            e.stopPropagation();
            if (currentSong) openExpandedPlayer("player");
          }}
        >
          <img
            src={currentSong?.cover || currentSong?.artwork || fallbackCover}
            alt={currentSong ? `${currentSong.title} cover` : "Music Galaxy"}
            className="sp-pb-cover"
          />
        </button>

        <div className="sp-pb-meta">
          <button
            type="button"
            className="sp-pb-title"
            onClick={(e) => {
              e.stopPropagation();
              if (currentSong) openExpandedPlayer("player");
            }}
          >
            {currentSong?.title || "Select a track to play"}
          </button>
          <div className="sp-pb-artist" onClick={(e) => e.stopPropagation()}>
            {currentSong ? (
              (currentSong.artists || [currentSong.artist]).map(
                (artistName, i) => (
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
                )
              )
            ) : (
              <span>Music Galaxy • Ready</span>
            )}
          </div>
        </div>

        <div className="sp-pb-left-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className={`sp-icon-subtle ${isFav ? "sp-liked" : ""}`}
            aria-label="Like song"
            title={isFav ? "Remove from Liked Songs" : "Save to Liked Songs"}
            onClick={toggleCurrentFavourite}
          >
            <Heart size={17} fill={isFav ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            className="sp-icon-subtle sp-pb-add-btn"
            aria-label="Add to playlist"
            title="Add to playlist"
            onClick={() => {
              if (currentSong) openAddToPlaylistModal(currentSong);
            }}
          >
            <Plus size={17} />
          </button>
        </div>
      </div>

      {/* CENTER: Playback Controls & Seek Bar */}
      <div className="sp-pb-center">
        <div className="sp-pb-controls">
          <button
            type="button"
            className={`sp-pb-btn sp-pb-hide-mobile ${
              isShuffling ? "active" : ""
            }`}
            aria-label="Toggle shuffle"
            title="Shuffle"
            onClick={toggleShuffle}
          >
            <Shuffle size={16} />
          </button>

          <button
            type="button"
            className="sp-pb-btn sp-pb-hide-mobile"
            aria-label="Previous song"
            title="Previous"
            onClick={prevSong}
          >
            <SkipBack size={18} fill="currentColor" />
          </button>

          <button
            type="button"
            className="sp-pb-play-btn"
            aria-label={isPlaying ? "Pause" : "Play"}
            title={isPlaying ? "Pause (Space)" : "Play (Space)"}
            onClick={togglePlayPause}
          >
            {isTrackLoading ? (
              <Loader2 size={18} className="sp-spin" />
            ) : isPlaying ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />
            )}
          </button>

          <button
            type="button"
            className="sp-pb-btn"
            aria-label="Next song"
            title="Next"
            onClick={() => nextSong(true)}
          >
            <SkipForward size={18} fill="currentColor" />
          </button>

          <button
            type="button"
            className={`sp-pb-btn sp-pb-hide-mobile ${
              repeatMode !== "off" ? "active" : ""
            }`}
            aria-label="Toggle repeat"
            title={`Repeat (${repeatMode})`}
            onClick={cycleRepeat}
          >
            {repeatMode === "one" ? (
              <Repeat1 size={16} />
            ) : (
              <Repeat size={16} />
            )}
          </button>
        </div>

        <div className="sp-pb-progress">
          <span className="sp-time-label">{formatTime(currentTime)}</span>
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
          <span className="sp-time-label">{formatTime(duration)}</span>
        </div>
      </div>

      {/* RIGHT: Lyrics, Queue, Connect Device, Volume, Fullscreen */}
      <div className="sp-pb-right">
        <button
          type="button"
          className={`sp-pb-btn ${expandedTab === "lyrics" ? "active" : ""}`}
          title="Lyrics"
          aria-label="Open Lyrics"
          onClick={() => openExpandedPlayer("lyrics")}
        >
          <Mic2 size={16} />
        </button>

        <button
          type="button"
          className={`sp-pb-btn ${
            (isRightPanelOpen && rightPanelTab === "queue") ||
            expandedTab === "queue"
              ? "active"
              : ""
          }`}
          title="Queue & Now Playing"
          aria-label="Toggle Queue panel"
          onClick={() => {
            if (window.innerWidth <= 1180) {
              openExpandedPlayer("queue");
            } else {
              toggleRightPanel("queue");
            }
          }}
        >
          <ListMusic size={17} />
        </button>

        <div className="sp-device-wrap">
          <button
            type="button"
            className={`sp-pb-btn ${deviceOpen ? "active" : ""}`}
            title="Connect to a device"
            aria-label="Connect to a device"
            onClick={() => setDeviceOpen((prev) => !prev)}
          >
            <MonitorSpeaker size={17} />
          </button>

          {deviceOpen && (
            <div
              className="sp-device-popover"
              role="dialog"
              aria-label="Connect to a device"
            >
              <div className="sp-device-title">Current device</div>
              <div className="sp-device-active">
                <MonitorSpeaker size={18} />
                <div>
                  <span>This Web Browser</span>
                  <small>Music Galaxy Web Player</small>
                </div>
              </div>
              <p className="sp-device-note">
                External speaker casting is UI-only in this browser app.
              </p>
            </div>
          )}
        </div>

        <div className="sp-volume-wrap">
          <button
            type="button"
            className="sp-pb-btn"
            aria-label="Mute or unmute"
            title="Mute (M)"
            onClick={toggleMute}
          >
            <VolumeIcon size={17} />
          </button>
          <div className="sp-range-wrap sp-vol-slider">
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

        <button
          type="button"
          className="sp-pb-btn"
          title="Full-screen player"
          aria-label="Expand player"
          onClick={() => openExpandedPlayer("player")}
        >
          <Maximize2 size={16} />
        </button>
      </div>
    </footer>
  );
}
