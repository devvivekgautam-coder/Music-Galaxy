import { useGalaxy } from "../context/GalaxyContext";

export default function AddToPlaylistModal() {
  const {
    playlists,
    addPlTrackId,
    setAddPlTrackId,
    getTrackById,
    setIsCreatePlOpen,
    setReopenAddAfterCreate,
    toggleSongInPlaylist,
  } = useGalaxy();

  const song = addPlTrackId ? getTrackById(addPlTrackId) : null;
  const isOpen = Boolean(song);

  const close = () => setAddPlTrackId(null);

  const createNewFromPicker = () => {
    setReopenAddAfterCreate(addPlTrackId);
    setAddPlTrackId(null);
    setIsCreatePlOpen(true);
  };

  return (
    <div
      className={`pl-modal-overlay ${isOpen ? "active" : ""}`}
      id="addPlModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        className="pl-modal-box add-pl-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="addPlModalTitle"
      >
        <div className="pl-modal-icon">
          <i className="fa-solid fa-list-ul" />
        </div>
        <h4 id="addPlModalTitle">Playlist Mein Add Karo</h4>
        <p id="addPlSongName">
          {song ? `${song.title} — ${song.artist}` : "Song select karo"}
        </p>

        <div className="add-pl-list" id="addPlList">
          {!playlists.length ? (
            <div className="add-pl-empty">
              Abhi koi playlist nahi hai. Niche &quot;New Playlist&quot; pe
              click karo!
            </div>
          ) : (
            song &&
            playlists.map((pl) => {
              const added = pl.songs.includes(song.id);
              return (
                <button
                  key={pl.id}
                  type="button"
                  className={`add-pl-option ${added ? "added" : ""}`}
                  onClick={() => toggleSongInPlaylist(pl.id, song.id)}
                >
                  <span>
                    <i className="fa-solid fa-circle-play" /> &nbsp;{pl.name} (
                    {pl.songs.length})
                  </span>
                  <i className={`fa-solid ${added ? "fa-check" : "fa-plus"}`} />
                </button>
              );
            })
          )}
        </div>

        <div className="pl-modal-actions" style={{ marginTop: "16px" }}>
          <button className="pl-cancel" type="button" onClick={close}>
            Close
          </button>
          <button
            className="pl-confirm"
            type="button"
            onClick={createNewFromPicker}
          >
            <i className="fa-solid fa-plus" /> New Playlist
          </button>
        </div>
      </div>
    </div>
  );
}
