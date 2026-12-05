import {
  AlertCircle,
  Disc3,
  Heart,
  ListMusic,
  Play,
  Plus,
  Shuffle,
  X,
} from "lucide-react";
import { slugify } from "../data/songs";
import { useGalaxy } from "../context/GalaxyContext";

export default function RightPanel() {
  const {
    songs,
    currentSong,
    upNextTracks,
    favourites,
    isPlaying,
    playbackError,
    isRightPanelOpen,
    setIsRightPanelOpen,
    rightPanelTab,
    setRightPanelTab,
    setSearchQuery,
    toggleCurrentFavourite,
    openAddToPlaylistModal,
    playSong,
    shufflePlay,
    navigate,
  } = useGalaxy();

  if (!isRightPanelOpen) return null;

  const isFav = currentSong ? favourites.includes(currentSong.id) : false;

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
    <aside className="sp-right-panel" aria-label="Now Playing and Queue">
      <div className="sp-right-header">
        <div className="sp-right-tabs">
          <button
            type="button"
            className={`sp-right-tab ${rightPanelTab === "now" ? "active" : ""}`}
            onClick={() => setRightPanelTab("now")}
          >
            Now Playing
          </button>
          <button
            type="button"
            className={`sp-right-tab ${rightPanelTab === "queue" ? "active" : ""}`}
            onClick={() => setRightPanelTab("queue")}
          >
            Queue
          </button>
        </div>
        <button
          type="button"
          className="sp-icon-subtle"
          aria-label="Close Now Playing panel"
          title="Close"
          onClick={() => setIsRightPanelOpen(false)}
        >
          <X size={18} />
        </button>
      </div>

      <div className="sp-right-scroll">
        {rightPanelTab === "now" ? (
          currentSong ? (
            <>
              <div className="sp-np-artwork-card">
                <img
                  src={currentSong.cover || currentSong.artwork}
                  alt={currentSong.title}
                  className="sp-np-cover"
                />
                <div className="sp-np-title-row">
                  <div className="sp-np-meta">
                    <h3>{currentSong.title}</h3>
                    <div className="sp-np-artists">
                      {(currentSong.artists || [currentSong.artist]).map(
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
                      )}
                    </div>
                  </div>
                  <div className="sp-np-actions">
                    <button
                      type="button"
                      className={`sp-icon-subtle ${isFav ? "sp-liked" : ""}`}
                      aria-label="Like song"
                      onClick={toggleCurrentFavourite}
                    >
                      <Heart
                        size={18}
                        fill={isFav ? "currentColor" : "none"}
                      />
                    </button>
                    <button
                      type="button"
                      className="sp-icon-subtle"
                      aria-label="Add to playlist"
                      onClick={() => openAddToPlaylistModal(currentSong)}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {playbackError && (
                <div className="sp-inline-alert" role="alert">
                  <AlertCircle size={15} />
                  <span>{playbackError}</span>
                </div>
              )}

              <div className="sp-np-info-card">
                <div className="sp-np-info-heading">
                  <Disc3 size={15} />
                  <span>About this track</span>
                </div>
                <div className="sp-np-info-grid">
                  <div>
                    <span className="sp-info-label">Source</span>
                    <span className="sp-info-val">
                      {currentSong.source === "youtube"
                        ? "YouTube Music"
                        : currentSong.album}
                    </span>
                  </div>
                  <div>
                    <span className="sp-info-label">Genre</span>
                    <span className="sp-info-val">
                      {currentSong.genre || "Music"}
                    </span>
                  </div>
                  <div>
                    <span className="sp-info-label">Mood</span>
                    <span className="sp-info-val">
                      {currentSong.mood || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="sp-info-label">Release</span>
                    <span className="sp-info-val">
                      {currentSong.year || "—"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="sp-upnext-section">
                <div className="sp-upnext-header">
                  <span>Next in queue</span>
                  <button
                    type="button"
                    className="sp-link-muted"
                    onClick={() => setRightPanelTab("queue")}
                  >
                    Open queue
                  </button>
                </div>
                <div className="sp-upnext-list">
                  {upNextTracks.slice(0, 5).map((track) => (
                    <button
                      key={track.id}
                      type="button"
                      className="sp-queue-row"
                      onClick={() => playSong(track)}
                    >
                      <img
                        src={track.cover || track.artwork}
                        alt={track.title}
                      />
                      <div className="sp-queue-meta">
                        <span>{track.title}</span>
                        <small>{track.artist}</small>
                      </div>
                      <Play size={14} className="sp-queue-play" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="sp-np-empty">
              <div className="sp-np-empty-icon">
                <ListMusic size={28} />
              </div>
              <h4>Ready to stream</h4>
              <p>
                Pick any YouTube Music or catalog track to see live artwork and
                queue details here.
              </p>
              <button
                type="button"
                className="sp-pill-btn sp-pill-green"
                onClick={shufflePlay}
              >
                <Shuffle size={15} />
                <span>Shuffle Play</span>
              </button>
            </div>
          )
        ) : (
          <div className="sp-queue-view">
            {currentSong && (
              <div className="sp-queue-group">
                <div className="sp-queue-label">Now playing</div>
                <div className="sp-queue-row active">
                  <img
                    src={currentSong.cover || currentSong.artwork}
                    alt={currentSong.title}
                  />
                  <div className="sp-queue-meta">
                    <span className="sp-green-text">{currentSong.title}</span>
                    <small>{currentSong.artist}</small>
                  </div>
                  {isPlaying && (
                    <span className="sp-eq" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="sp-queue-group">
              <div className="sp-queue-label">
                Next up ({upNextTracks.length || songs.length})
              </div>
              <div className="sp-upnext-list">
                {(upNextTracks.length ? upNextTracks : songs).map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    className="sp-queue-row"
                    onClick={() => playSong(track)}
                  >
                    <img
                      src={track.cover || track.artwork}
                      alt={track.title}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="sp-queue-meta">
                      <span>{track.title}</span>
                      <small>{track.artist}</small>
                    </div>
                    <Play size={14} className="sp-queue-play" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
