import { Heart, Loader2, Lock, Pause, Play, Plus, X } from "lucide-react";
import { slugify } from "../data/songs";
import { formatTime, useGalaxy } from "../context/GalaxyContext";

export default function TrackList({
  tracks,
  showAlbum = true,
  customPlaylistId = null,
}) {
  const {
    currentSongId,
    isPlaying,
    isTrackLoading,
    favourites,
    songDurations,
    setSearchQuery,
    playTrackList,
    togglePlayPause,
    toggleFavourite,
    openAddToPlaylistModal,
    removeSongFromPlaylist,
    navigate,
  } = useGalaxy();

  if (!tracks.length) return null;

  return (
    <div className="sp-tracklist" role="table" aria-label="Track list">
      <div className="sp-tracklist-head" role="row">
        <span className="col-num">#</span>
        <span className="col-title">Title</span>
        {showAlbum && <span className="col-album">Album</span>}
        <span className="col-actions" />
        <span className="col-dur">Duration</span>
      </div>

      <div className="sp-tracklist-body">
        {tracks.map((track, idx) => {
          const isCurrent = currentSongId === track.id;
          const activePlaying = isCurrent && isPlaying;
          const activeBuffering = isCurrent && isTrackLoading;
          const isFav = favourites.includes(track.id);
          const unavailable =
            track.source === "youtube" && track.isStreamable === false;
          const dur = songDurations[track.id] || track.duration || 0;
          const artists =
            Array.isArray(track.artists) && track.artists.length
              ? track.artists
              : [track.artist];

          const handleArtistClick = (artistName) => {
            if (track.source === "youtube") {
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

          const handleAlbumClick = () => {
            if (track.source === "youtube" && track.albumId) {
              navigate(`/album/${track.albumId}`);
            } else if (track.source === "local") {
              navigate(`/album/${slugify(track.album)}`);
            }
          };

          const handleRowActivate = () => {
            if (unavailable) return;
            if (isCurrent) {
              togglePlayPause();
            } else {
              playTrackList(tracks, idx);
            }
          };

          return (
            <div
              key={`${track.id}-${idx}`}
              className={`sp-track-row ${isCurrent ? "active" : ""} ${
                unavailable ? "unavailable" : ""
              }`}
              role="row"
              tabIndex={0}
              onClick={handleRowActivate}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleRowActivate();
                }
              }}
            >
              <div className="col-num">
                <span className="sp-track-index">
                  {activeBuffering ? (
                    <Loader2 size={14} className="sp-spin" />
                  ) : activePlaying ? (
                    <span className="sp-eq" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : unavailable ? (
                    <Lock size={13} />
                  ) : (
                    idx + 1
                  )}
                </span>
                <button
                  type="button"
                  className="sp-track-play-icon"
                  aria-label={activePlaying ? "Pause" : "Play"}
                  disabled={unavailable}
                >
                  {activeBuffering ? (
                    <Loader2 size={14} className="sp-spin" />
                  ) : activePlaying ? (
                    <Pause size={14} fill="currentColor" />
                  ) : (
                    <Play size={14} fill="currentColor" />
                  )}
                </button>
              </div>

              <div className="col-title">
                <img
                  src={track.cover || track.artwork}
                  alt={track.title}
                  loading="lazy"
                />
                <div className="sp-track-title-meta">
                  <span className="sp-track-name">{track.title}</span>
                  <span
                    className="sp-track-artists"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {artists.map((artistName, i) => (
                      <span key={`${artistName}-${i}`}>
                        {i > 0 && ", "}
                        <button
                          type="button"
                          className="sp-inline-link"
                          onClick={() => handleArtistClick(artistName)}
                        >
                          {artistName}
                        </button>
                      </span>
                    ))}
                  </span>
                </div>
              </div>

              {showAlbum && (
                <div className="col-album" onClick={(e) => e.stopPropagation()}>
                  {track.source === "local" || track.albumId ? (
                    <button
                      type="button"
                      className="sp-inline-link"
                      onClick={handleAlbumClick}
                    >
                      {track.album}
                    </button>
                  ) : (
                    <span>{track.album}</span>
                  )}
                </div>
              )}

              <div className="col-actions" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className={`sp-row-action-btn ${isFav ? "liked" : ""}`}
                  aria-label="Toggle like"
                  title={
                    isFav ? "Remove from Liked Songs" : "Save to Liked Songs"
                  }
                  onClick={() => toggleFavourite(track.id, track)}
                >
                  <Heart size={15} fill={isFav ? "currentColor" : "none"} />
                </button>

                {customPlaylistId ? (
                  <button
                    type="button"
                    className="sp-row-action-btn danger"
                    aria-label="Remove from playlist"
                    title="Remove from playlist"
                    onClick={() =>
                      removeSongFromPlaylist(customPlaylistId, track.id)
                    }
                  >
                    <X size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="sp-row-action-btn"
                    aria-label="Add to playlist"
                    title="Add to playlist"
                    onClick={() => openAddToPlaylistModal(track)}
                  >
                    <Plus size={15} />
                  </button>
                )}
              </div>

              <div className="col-dur">{dur ? formatTime(dur) : "—:—"}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
