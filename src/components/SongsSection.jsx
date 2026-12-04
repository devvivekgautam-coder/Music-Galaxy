import { ARTIST_FILTERS } from "../data/songs";
import { useGalaxy } from "../context/GalaxyContext";
import SongCard from "./SongCard";

export default function SongsSection() {
  const { viewData, artistFilter, selectArtistFilter } = useGalaxy();

  return (
    <>
      <div className="section-header">
        <div className="section-title-block">
          <h2 className="section-title">
            <span className="title-accent" />
            <span id="sectionTitleText">{viewData.title}</span>
          </h2>
          <p className="section-sub" id="sectionSubText">
            {viewData.subtitle}
          </p>
        </div>

        {viewData.showFilters && (
          <div className="section-filters" id="filterRow">
            {ARTIST_FILTERS.map((filter) => (
              <button
                key={filter.query}
                type="button"
                className={`filter-btn ${
                  artistFilter === filter.query ? "active" : ""
                }`}
                onClick={() => selectArtistFilter(filter.query)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="songs-grid" id="songsGrid">
        {viewData.list.length === 0 ? (
          <div className="empty-pl" style={{ gridColumn: "1 / -1" }}>
            {viewData.emptyMsg}
          </div>
        ) : (
          viewData.list.map((song, idx) => (
            <SongCard key={song.id} song={song} animIndex={idx} />
          ))
        )}
      </div>
    </>
  );
}
