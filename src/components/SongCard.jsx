import { songs } from "../data/songs";
import { useGalaxy } from "../context/GalaxyContext";

export default function SongCard({ song, animIndex }) {
  const {
    user,
    favourites,
    activeView,
    currentIndex,
    isPlaying,
    playSong,
    toggleFavourite,
    setAddPlSongIndex,
    removeSongFromPlaylist,
  } = useGalaxy();

  const globalIdx = songs.indexOf(song);
  const isFav = favourites.includes(song.id);
  const isActive = currentIndex === globalIdx;
  const isLocked = !user;
  const inPlaylistId = activeView.type === "playlist" ? activeView.playlistId : null;

  return (
    <div
      className={`song-card ${isFav ? "has-fav" : ""} ${
        isActive ? "activeSong" : ""
      } ${isActive && isPlaying ? "is-playing" : ""} ${
        isLocked ? "locked-card" : ""
      }`}
      data-index={globalIdx}
      tabIndex={0}
      role="button"
      aria-label={
        isLocked
          ? `Login required to play ${song.title}`
          : `Play ${song.title} by ${song.artist}`
      }
      style={{ animationDelay: `${Math.min(animIndex, 12) * 0.035}s` }}
      onClick={() => playSong(globalIdx)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          playSong(globalIdx);
        }
      }}
    >
      <div className="song-card-img">
        <img src={song.cover} alt={song.title} loading="lazy" />
        <div className="song-card-overlay">
          <i
            className={`fa-solid ${
              isLocked
                ? "fa-lock"
                : isActive && isPlaying
                  ? "fa-pause"
                  : "fa-play"
            }`}
          />
        </div>
        <div className="card-eq" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="song-card-actions">
          <button
            type="button"
            className={`card-action-btn card-fav-btn ${isFav ? "fav-active" : ""}`}
            title={isFav ? "Remove from Favourites" : "Add to Favourites"}
            aria-label={`Toggle favourite for ${song.title}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleFavourite(song.id);
            }}
          >
            <i className={`fa-${isFav ? "solid" : "regular"} fa-heart`} />
          </button>

          {inPlaylistId ? (
            <button
              type="button"
              className="card-action-btn remove-pl-btn"
              title="Remove from Playlist"
              aria-label={`Remove ${song.title} from playlist`}
              onClick={(e) => {
                e.stopPropagation();
                removeSongFromPlaylist(inPlaylistId, song.id);
              }}
            >
              <i className="fa-solid fa-xmark" />
            </button>
          ) : (
            <button
              type="button"
              className="card-action-btn"
              title="Add to Playlist"
              aria-label={`Add ${song.title} to playlist`}
              onClick={(e) => {
                e.stopPropagation();
                setAddPlSongIndex(globalIdx);
              }}
            >
              <i className="fa-solid fa-plus" />
            </button>
          )}
        </div>
      </div>

      <h5>{song.title}</h5>
      <p>{song.artist}</p>
    </div>
  );
}
