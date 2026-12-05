import { useEffect, useRef, useState } from "react";
import { useGalaxy } from "../context/GalaxyContext";

export default function CreatePlaylistModal() {
  const {
    isCreatePlOpen,
    setIsCreatePlOpen,
    createPlaylist,
    reopenAddAfterCreate,
    setReopenAddAfterCreate,
    setAddPlTrackId,
    getTrackById,
    toggleSongInPlaylist,
  } = useGalaxy();

  const [name, setName] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isCreatePlOpen) {
      setName("");
      const timer = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(timer);
    }
  }, [isCreatePlOpen]);

  const close = () => {
    setIsCreatePlOpen(false);
    setReopenAddAfterCreate(null);
  };

  const confirm = () => {
    const created = createPlaylist(name);
    if (!created) {
      inputRef.current?.focus();
      return;
    }
    setIsCreatePlOpen(false);

    if (reopenAddAfterCreate !== null && reopenAddAfterCreate !== undefined) {
      const track = getTrackById(reopenAddAfterCreate);
      setReopenAddAfterCreate(null);
      if (track) {
        toggleSongInPlaylist(created.id, track.id);
        setAddPlTrackId(track.id);
      }
    }
  };

  return (
    <div
      className={`pl-modal-overlay ${isCreatePlOpen ? "active" : ""}`}
      id="plModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        className="pl-modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="plModalTitle"
      >
        <div className="pl-modal-icon">
          <i className="fa-solid fa-record-vinyl" />
        </div>
        <h4 id="plModalTitle">Nayi Playlist Banao</h4>
        <p>Apni playlist ka naam likho</p>
        <input
          ref={inputRef}
          type="text"
          id="plInput"
          placeholder="e.g. Party Mix, Sad Vibes…"
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") confirm();
          }}
        />
        <div className="pl-modal-actions">
          <button className="pl-cancel" type="button" onClick={close}>
            Cancel
          </button>
          <button className="pl-confirm" type="button" onClick={confirm}>
            <i className="fa-solid fa-plus" /> Banao
          </button>
        </div>
      </div>
    </div>
  );
}
