import { ytMusicGet } from "./ytMusicClient";

function getFallbackArtwork() {
  return `${import.meta.env.BASE_URL}assets/images/item-1.jpg`;
}

export function pickThumb(thumbnails) {
  const list = Array.isArray(thumbnails) ? thumbnails : [];
  if (!list.length) return getFallbackArtwork();
  const sorted = [...list].sort(
    (a, b) => (b?.width || 0) - (a?.width || 0)
  );
  const best = sorted.find(
    (t) => typeof t?.url === "string" && t.url.startsWith("http")
  );
  return best?.url || getFallbackArtwork();
}

export function parseDurationText(text) {
  if (typeof text !== "string" || !text.includes(":")) return 0;
  const parts = text.split(":").map((n) => parseInt(n, 10));
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

export function normalizeYtMusicTrack(raw, fallbackAlbum = null) {
  if (!raw || !raw.videoId) return null;
  const videoId = String(raw.videoId);
  const rawArtists = Array.isArray(raw.artists)
    ? raw.artists.filter((a) => a?.name)
    : [];
  const primaryArtist = rawArtists[0] || null;
  const artistNames = rawArtists.length
    ? rawArtists.map((a) => a.name)
    : ["YouTube Music"];

  const cover = pickThumb(raw.thumbnails || raw.thumbnail);
  const durationSec = Number.isFinite(raw.duration_seconds)
    ? raw.duration_seconds
    : parseDurationText(raw.duration || raw.length);

  const albumName =
    typeof raw.album === "string"
      ? raw.album
      : raw.album?.name || fallbackAlbum || "YouTube Music";
  const albumBrowseId =
    typeof raw.album === "object" && raw.album?.id ? raw.album.id : null;

  return {
    id: `ytm:${videoId}`,
    rawId: videoId,
    videoId,
    title: raw.title || "Untitled Track",
    artist: artistNames.join(", "),
    artists: artistNames,
    artistChannelId: primaryArtist?.id || null,
    artistId: primaryArtist?.id ? `ytm-artist:${primaryArtist.id}` : null,
    album: albumName,
    albumId: albumBrowseId ? `ytm-album:${albumBrowseId}` : null,
    artwork: cover,
    cover,
    duration: Number.isFinite(durationSec) ? durationSec : 0,
    views: raw.views || null,
    year: raw.year || null,
    genre: raw.resultType === "video" ? "Music Video" : "YouTube Music",
    mood: "",
    isStreamable: raw.isAvailable !== false,
    source: "youtube",
    provider: "youtube-music-rapidapi",
    streamUrl: null,
  };
}

export function normalizeYtMusicAlbum(raw) {
  if (!raw) return null;
  const browseId = raw.browseId || raw.id;
  if (!browseId) return null;
  const rawArtists = Array.isArray(raw.artists)
    ? raw.artists.filter((a) => a?.name)
    : [];
  const artistNames = rawArtists.length
    ? rawArtists.map((a) => a.name).join(", ")
    : "Various Artists";

  return {
    id: `ytm-album:${browseId}`,
    browseId: String(browseId),
    title: raw.title || "Album",
    artist: artistNames,
    cover: pickThumb(raw.thumbnails || raw.thumbnail),
    year: raw.year || "",
    source: "youtube",
  };
}

export function normalizeYtMusicArtist(raw) {
  if (!raw) return null;
  const browseId = raw.browseId || raw.channelId || raw.id;
  if (!browseId) return null;
  return {
    id: `ytm-artist:${browseId}`,
    browseId: String(browseId),
    name: raw.title || raw.artist || raw.name || "Artist",
    cover: pickThumb(raw.thumbnails || raw.thumbnail),
    subscribers: raw.subscribers || null,
    rank: raw.rank || null,
    trend: raw.trend || null,
    source: "youtube",
  };
}

export async function searchYtMusic({
  query,
  lang = "en",
  limit = 35,
  signal,
} = {}) {
  const q = String(query || "").trim();
  if (!q) {
    return { songs: [], videos: [], allTracks: [], albums: [], artists: [] };
  }

  const raw = await ytMusicGet("/popular/search", {
    params: { lang, query: q, limit },
    signal,
  });

  const list = Array.isArray(raw) ? raw : [];
  const songs = [];
  const videos = [];
  const albums = [];
  const artists = [];
  const seenVideos = new Set();

  list.forEach((item) => {
    if (!item) return;
    if (item.videoId && (item.resultType === "song" || item.resultType === "video" || !item.resultType)) {
      if (seenVideos.has(item.videoId)) return;
      seenVideos.add(item.videoId);
      const track = normalizeYtMusicTrack(item);
      if (track) {
        if (item.resultType === "video") videos.push(track);
        else songs.push(track);
      }
    } else if (item.resultType === "album" && item.browseId) {
      const alb = normalizeYtMusicAlbum(item);
      if (alb) albums.push(alb);
    } else if (item.resultType === "artist" && item.browseId) {
      const art = normalizeYtMusicArtist(item);
      if (art) artists.push(art);
    }
  });

  const allTracks = [...songs, ...videos];
  return { songs, videos, allTracks, albums, artists };
}

export async function getYtMusicTrends({ country = "IN", signal } = {}) {
  const data = await ytMusicGet("/popular/trends", {
    params: { country },
    signal,
  });

  const artists = Array.isArray(data?.artists)
    ? data.artists.map(normalizeYtMusicArtist).filter(Boolean)
    : [];

  const videoCharts = Array.isArray(data?.videos)
    ? data.videos.map((v) => ({
        id: v.playlistId,
        playlistId: v.playlistId,
        title: v.title || "Trending Chart",
        cover: pickThumb(v.thumbnails),
      }))
    : [];

  const languageCharts = Array.isArray(data?.languages)
    ? data.languages.map((v) => ({
        id: v.playlistId,
        playlistId: v.playlistId,
        title: v.title || "Regional Chart",
        cover: pickThumb(v.thumbnails),
      }))
    : [];

  return { artists, videoCharts, languageCharts };
}

export async function getYtMusicCategories({ lang = "en", signal } = {}) {
  const data = await ytMusicGet("/popular/categories", {
    params: { lang },
    signal,
  });
  return {
    genres: Array.isArray(data?.Genres) ? data.Genres : [],
    moods: Array.isArray(data?.["Moods & moments"])
      ? data["Moods & moments"]
      : [],
  };
}

export async function getYtMusicArtist(channelId, { signal } = {}) {
  const data = await ytMusicGet("/get_artist", {
    params: { channel_id: channelId },
    signal,
  });

  if (!data) return null;

  const songs = (data.songs?.results || [])
    .map((item) => normalizeYtMusicTrack(item))
    .filter(Boolean);
  const videos = (data.videos?.results || [])
    .map((item) => normalizeYtMusicTrack(item))
    .filter(Boolean);
  const albums = (data.albums?.results || [])
    .map((item) => normalizeYtMusicAlbum({ ...item, artists: [{ name: data.name }] }))
    .filter(Boolean);
  const singles = (data.singles?.results || [])
    .map((item) => normalizeYtMusicAlbum({ ...item, artists: [{ name: data.name }] }))
    .filter(Boolean);
  const related = (data.related?.results || [])
    .map(normalizeYtMusicArtist)
    .filter(Boolean);

  return {
    id: `ytm-artist:${channelId}`,
    browseId: channelId,
    name: data.name || "Artist",
    description: data.description || "",
    subscribers: data.subscribers || null,
    monthlyListeners: data.monthlyListeners || null,
    views: data.views || null,
    cover: pickThumb(data.thumbnails),
    songs,
    videos,
    albums,
    singles,
    related,
    source: "youtube",
  };
}

export async function getYtMusicAlbum(browseId, { signal } = {}) {
  const data = await ytMusicGet("/get_album", {
    params: { browse_id: browseId },
    signal,
  });

  if (!data) return null;

  const artists = Array.isArray(data.artists)
    ? data.artists.filter((a) => a?.name)
    : [];
  const albumTitle = data.title || "Album";
  const cover = pickThumb(data.thumbnails);

  const tracks = (data.tracks || [])
    .map((t) => {
      const normalized = normalizeYtMusicTrack(t, albumTitle);
      if (normalized && !t.thumbnails && !t.thumbnail) {
        normalized.cover = cover;
        normalized.artwork = cover;
      }
      return normalized;
    })
    .filter(Boolean);

  return {
    id: `ytm-album:${browseId}`,
    browseId,
    title: albumTitle,
    description: data.description || "",
    year: data.year || "",
    durationText: data.duration || "",
    trackCount: data.trackCount || tracks.length,
    cover,
    artists,
    artist: artists.map((a) => a.name).join(", ") || "Various Artists",
    tracks,
    source: "youtube",
  };
}

export async function getYtMusicWatchPlaylist(videoId, { signal } = {}) {
  const data = await ytMusicGet("/get_watch_playlist", {
    params: { video_id: videoId },
    signal,
  });

  const tracks = (data?.tracks || [])
    .map((t) => normalizeYtMusicTrack(t))
    .filter(Boolean);

  return {
    tracks,
    lyricsBrowseId: data?.lyrics || null,
    relatedBrowseId: data?.related || null,
  };
}

export async function getYtMusicLyrics(browseId, { signal } = {}) {
  if (!browseId) return null;
  const data = await ytMusicGet("/get_lyrics", {
    params: { browse_id: browseId },
    signal,
  });
  if (!data) return null;
  return {
    lyrics: data.lyrics || "",
    source: data.source || "",
    hasTimestamps: Boolean(data.hasTimestamps),
  };
}
