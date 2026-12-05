import {
  AlertCircle,
  Play,
  RefreshCw,
  Share2,
  Shuffle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useGalaxy } from "../context/GalaxyContext";
import { getYtMusicArtist } from "../services/ytMusic/ytMusicService";
import MediaCard from "../components/MediaCard";
import TrackList from "../components/TrackList";

export default function ArtistView() {
  const {
    route,
    artists,
    albums,
    trendingState,
    registerTracks,
    playTrackList,
    shareCurrentView,
    navigate,
  } = useGalaxy();

  const isYtmArtist = String(route.id || "").startsWith("ytm-artist:");
  const [remoteArtist, setRemoteArtist] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    if (!isYtmArtist) {
      setRemoteArtist(null);
      setLoading(false);
      setError(null);
      return;
    }

    const channelId = String(route.id).replace(/^ytm-artist:/, "");
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    (async () => {
      try {
        const profile = await getYtMusicArtist(channelId, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (profile) {
          registerTracks([...profile.songs, ...profile.videos]);
        }
        setRemoteArtist(profile);
      } catch (err) {
        if (err?.name !== "AbortError") {
          setError(err?.message || "Failed to load artist profile.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [isYtmArtist, registerTracks, retryTick, route.id]);

  const localArtist = useMemo(
    () =>
      !isYtmArtist
        ? artists.find((a) => a.id === route.id) || artists[0]
        : null,
    [artists, isYtmArtist, route.id]
  );

  const artist = isYtmArtist ? remoteArtist : localArtist;
  const artistTracks = isYtmArtist
    ? remoteArtist?.songs || []
    : localArtist?.songs || [];
  const artistVideos = isYtmArtist ? remoteArtist?.videos || [] : [];

  const artistAlbums = useMemo(() => {
    if (isYtmArtist) return remoteArtist?.albums || [];
    if (!localArtist) return [];
    const albumNames = new Set(localArtist.songs.map((s) => s.album));
    return albums.filter((alb) => albumNames.has(alb.title));
  }, [albums, isYtmArtist, localArtist, remoteArtist?.albums]);

  const artistSingles = isYtmArtist ? remoteArtist?.singles || [] : [];

  const similarArtists = useMemo(() => {
    if (isYtmArtist) {
      return (remoteArtist?.related || []).slice(0, 8);
    }
    const pool = trendingState.trendingArtists.length
      ? trendingState.trendingArtists
      : artists;
    return pool.filter((a) => a.id !== route.id).slice(0, 6);
  }, [
    artists,
    isYtmArtist,
    remoteArtist?.related,
    route.id,
    trendingState.trendingArtists,
  ]);

  if (loading && !artist) {
    return (
      <div className="sp-page sp-artist-page">
        <div className="sp-detail-hero sp-artist-hero">
          <div className="sp-detail-cover circular sp-skeleton-box" />
          <div className="sp-detail-meta" style={{ maxWidth: 360 }}>
            <div className="sp-skeleton-line" style={{ height: 28 }} />
            <div className="sp-skeleton-line short" />
          </div>
        </div>
      </div>
    );
  }

  if (error && !artist) {
    return (
      <div className="sp-page">
        <div className="sp-api-banner" role="alert">
          <div className="sp-api-banner-msg">
            <AlertCircle size={18} />
            <span>{error}</span>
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
      </div>
    );
  }

  if (!artist) return null;

  return (
    <div className="sp-page sp-artist-page">
      <div
        className="sp-detail-hero sp-artist-hero"
        style={{
          background: `linear-gradient(180deg, ${
            artist.accent || "#1DB954"
          }55 0%, rgba(18, 18, 18, 0.95) 100%)`,
        }}
      >
        <div className="sp-detail-cover circular">
          <img src={artist.cover} alt={artist.name} />
        </div>
        <div className="sp-detail-meta">
          <span className="sp-detail-badge">ARTIST</span>
          <h1>{artist.name}</h1>
          {artist.description && (
            <p className="sp-detail-desc sp-artist-bio">{artist.description}</p>
          )}
          <div className="sp-detail-stats">
            {artist.monthlyListeners && (
              <>
                <span>{artist.monthlyListeners}</span>
                <span>•</span>
              </>
            )}
            {artist.subscribers && (
              <>
                <span>{artist.subscribers} subscribers</span>
                <span>•</span>
              </>
            )}
            <span>{artistTracks.length} top songs</span>
            {artistAlbums.length > 0 && (
              <>
                <span>•</span>
                <span>{artistAlbums.length} albums</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="sp-detail-actions">
        <button
          type="button"
          className="sp-big-play-btn"
          aria-label={`Play ${artist.name}`}
          onClick={() =>
            playTrackList(
              artistTracks.length ? artistTracks : artistVideos,
              0
            )
          }
        >
          <Play size={24} fill="currentColor" style={{ marginLeft: 2 }} />
        </button>

        <button
          type="button"
          className="sp-action-icon-btn"
          title="Shuffle Artist"
          aria-label="Shuffle Artist"
          onClick={() =>
            playTrackList(
              artistTracks.length ? artistTracks : artistVideos,
              0,
              true
            )
          }
        >
          <Shuffle size={22} />
        </button>

        <button
          type="button"
          className="sp-action-icon-btn"
          title="Share Artist"
          aria-label="Share Artist"
          onClick={() => shareCurrentView(artist.name)}
        >
          <Share2 size={20} />
        </button>
      </div>

      <section className="sp-section">
        <h2>Popular Songs</h2>
        {artistTracks.length === 0 ? (
          <div className="sp-empty-state">
            <h3>No songs listed</h3>
            <p>Check albums or videos below.</p>
          </div>
        ) : (
          <TrackList tracks={artistTracks} showAlbum />
        )}
      </section>

      {artistVideos.length > 0 && (
        <section className="sp-section">
          <h2>Music Videos</h2>
          <div className="sp-card-row">
            {artistVideos.slice(0, 8).map((vid, idx) => (
              <MediaCard
                key={vid.id}
                title={vid.title}
                subtitle={vid.views || vid.artist}
                cover={vid.cover}
                onClick={() => playTrackList(artistVideos, idx)}
                onPlay={() => playTrackList(artistVideos, idx)}
              />
            ))}
          </div>
        </section>
      )}

      {artistAlbums.length > 0 && (
        <section className="sp-section">
          <h2>Albums</h2>
          <div className="sp-card-row">
            {artistAlbums.map((alb) => (
              <MediaCard
                key={alb.id}
                title={alb.title}
                subtitle={alb.year ? `${alb.year} • Album` : "Album"}
                cover={alb.cover}
                onClick={() => navigate(`/album/${alb.id}`)}
                onPlay={
                  alb.songs?.length
                    ? () => playTrackList(alb.songs, 0)
                    : undefined
                }
              />
            ))}
          </div>
        </section>
      )}

      {artistSingles.length > 0 && (
        <section className="sp-section">
          <h2>Singles &amp; EPs</h2>
          <div className="sp-card-row">
            {artistSingles.map((s) => (
              <MediaCard
                key={s.id}
                title={s.title}
                subtitle={s.year ? `${s.year} • Single` : "Single"}
                cover={s.cover}
                onClick={() => navigate(`/album/${s.id}`)}
              />
            ))}
          </div>
        </section>
      )}

      {similarArtists.length > 0 && (
        <section className="sp-section">
          <h2>Fans Also Listen To</h2>
          <div className="sp-card-row">
            {similarArtists.map((sim) => (
              <MediaCard
                key={sim.id}
                title={sim.name}
                subtitle={
                  sim.subscribers
                    ? `${sim.subscribers} subscribers`
                    : "Artist"
                }
                cover={sim.cover}
                isCircular
                onClick={() => navigate(`/artist/${sim.id}`)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
