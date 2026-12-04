import { formatTime, useGalaxy } from "../context/GalaxyContext";

export default function PlayerBar() {
  const {
    currentIndex,
    currentSong,
    hasLoadedSong,
    isPlaying,
    currentTime,
    duration,
    progressPct,
    volume,
    isShuffling,
    repeatMode,
    favourites,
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
    setAddPlSongIndex,
  } = useGalaxy();

  const isFav = currentSong ? favourites.includes(currentSong.id) : false;
  const volIconClass =
    volume === 0
      ? "fa-solid fa-volume-xmark"
      : volume < 0.5
        ? "fa-solid fa-volume-low"
        : "fa-solid fa-volume-high";

  return (
    <div
      className={`player-bar ${hasLoadedSong ? "visible" : ""}`}
      id="playerBar"
      role="region"
      aria-label="Music Player"
    >
      <div className="pb-song-info">
        <div className="pb-cover-wrap">
          <img
            id="songCover"
            src={currentSong?.cover || `${import.meta.env.BASE_URL}assets/images/item-1.jpg`}
            alt={currentSong ? `${currentSong.title} cover` : "Album cover"}
            className={`pb-cover ${isPlaying ? "spinning" : ""}`}
          />
        </div>
        <div className="pb-meta">
          <h6 id="songTitle">{currentSong?.title || "Select a song"}</h6>
          <p id="songArtist">{currentSong?.artist || "Music Galaxy"}</p>
        </div>
        <div className="pb-song-actions">
          <button
            className={`pb-icon-btn pb-heart-btn ${isFav ? "active" : ""}`}
            id="pbHeartBtn"
            type="button"
            title="Favourite"
            aria-label="Toggle favourite"
            onClick={toggleCurrentFavourite}
          >
            <i className={`fa-${isFav ? "solid" : "regular"} fa-heart`} />
          </button>
          <button
            className="pb-icon-btn pb-addpl-btn"
            id="pbAddPlBtn"
            type="button"
            title="Add to Playlist"
            aria-label="Add current song to playlist"
            onClick={() => setAddPlSongIndex(currentIndex)}
          >
            <i className="fa-solid fa-plus" />
          </button>
        </div>
      </div>

      <div className="pb-center">
        <div className="pb-controls">
          <button
            className={`pb-icon-btn ${isShuffling ? "active" : ""}`}
            id="shuffle"
            type="button"
            title="Shuffle"
            aria-label="Toggle shuffle"
            onClick={toggleShuffle}
          >
            <i className="fa-solid fa-shuffle" />
          </button>
          <button
            className="pb-icon-btn"
            id="prev"
            type="button"
            title="Previous"
            aria-label="Previous song"
            onClick={prevSong}
          >
            <i className="fa-solid fa-backward-step" />
          </button>
          <button
            id="play"
            className="pb-play-btn"
            type="button"
            title="Play / Pause"
            aria-label="Play or pause"
            onClick={togglePlayPause}
          >
            <i className={`fa-solid ${isPlaying ? "fa-pause" : "fa-play"}`} />
          </button>
          <button
            className="pb-icon-btn"
            id="next"
            type="button"
            title="Next"
            aria-label="Next song"
            onClick={() => nextSong(true)}
          >
            <i className="fa-solid fa-forward-step" />
          </button>
          <button
            className={`pb-icon-btn ${repeatMode !== "off" ? "active" : ""} ${
              repeatMode === "one" ? "repeat-one" : ""
            }`}
            id="repeat"
            type="button"
            title="Repeat"
            aria-label="Toggle repeat"
            onClick={cycleRepeat}
          >
            <i className="fa-solid fa-repeat" />
            <span className="repeat-badge" id="repeatBadge">
              1
            </span>
          </button>
        </div>

        <div className="pb-progress-row">
          <span id="currentTime">{formatTime(currentTime)}</span>
          <div className="progress-wrap">
            <input
              type="range"
              id="progress"
              min="0"
              max="100"
              step="0.1"
              value={progressPct}
              style={{ "--seek-pct": `${progressPct}%` }}
              aria-label="Seek audio"
              onPointerDown={startSeeking}
              onPointerUp={endSeeking}
              onPointerCancel={endSeeking}
              onChange={(e) => handleSeekInput(e.target.value)}
            />
          </div>
          <span id="duration">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="pb-right">
        <div className="pb-volume">
          <button
            className="pb-icon-btn pb-vol-btn"
            id="volBtn"
            type="button"
            title="Mute / Unmute"
            aria-label="Mute or unmute"
            onClick={toggleMute}
          >
            <i id="volIcon" className={volIconClass} />
          </button>
          <input
            type="range"
            id="volume"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            style={{ "--vol-pct": `${volume * 100}%` }}
            aria-label="Volume"
            onChange={(e) => handleVolumeChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
