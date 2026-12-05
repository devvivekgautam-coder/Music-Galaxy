import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  BROWSE_CATEGORIES,
  CURATED_PLAYLISTS,
  getAllAlbums,
  getAllArtists,
  songs as localSongs,
} from "../data/songs";
import { useYtMusicTrends } from "../hooks/useYtMusicTrends";
import { usePwaController } from "../hooks/usePwaController";
import { useMediaSession } from "../hooks/useMediaSession";
import {
  getYtMusicLyrics,
  getYtMusicWatchPlaylist,
} from "../services/ytMusic/ytMusicService";

const GalaxyContext = createContext(null);
const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function loadGoogleGsiScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve(window.google);
      return;
    }
    const existing = document.getElementById("google-gsi-script");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google));
      existing.addEventListener("error", reject);
      return;
    }
    const script = document.createElement("script");
    script.id = "google-gsi-script";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => reject(new Error("Google script failed to load"));
    document.head.appendChild(script);
  });
}

export function formatTime(t) {
  if (!Number.isFinite(t) || t <= 0) return "0:00";
  const m = Math.floor(t / 60);
  const s = String(Math.floor(t % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

export function formatTotalDuration(secondsList) {
  const valid = secondsList.filter((s) => Number.isFinite(s) && s > 0);
  if (!valid.length) return null;
  const totalSec = Math.round(valid.reduce((acc, s) => acc + s, 0));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs} hr ${remMins} min`;
  }
  return `${mins} min ${secs} sec`;
}

function parseHashRoute() {
  const rawHash = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart] = rawHash.split("?");
  const segments = pathPart.split("/").filter(Boolean);

  if (segments.length === 0) return { page: "home" };
  const [first, second] = segments;

  if (first === "search") return { page: "search" };
  if (first === "library") return { page: "library" };
  if (first === "profile") return { page: "profile" };
  if (first === "liked") return { page: "playlist", kind: "liked", id: "liked" };
  if (first === "recent") return { page: "playlist", kind: "recent", id: "recent" };
  if (first === "playlist" && second) {
    return { page: "playlist", kind: "auto", id: decodeURIComponent(second) };
  }
  if (first === "album" && second) {
    return { page: "album", id: decodeURIComponent(second) };
  }
  if (first === "artist" && second) {
    return { page: "artist", id: decodeURIComponent(second) };
  }
  if (first === "genre" && second) {
    return { page: "genre", id: decodeURIComponent(second) };
  }
  return { page: "home" };
}

function buildInitialTrackMap() {
  const map = new Map();
  localSongs.forEach((s) => {
    map.set(s.id, { ...s, source: "local", streamUrl: null });
  });
  const unifiedCache = readStorage("mg_track_cache", {});
  Object.values(unifiedCache).forEach((t) => {
    if (t && t.id && (t.source === "youtube" || t.source === "local")) {
      map.set(t.id, { ...t, streamUrl: null });
    }
  });
  return map;
}

export function GalaxyProvider({ children }) {
  const audioRef = useRef(null);
  const ytControllerRef = useRef(null);
  const activeSourceRef = useRef(null);
  const mainScrollRef = useRef(null);
  const isSeekingRef = useRef(false);
  const lastVolumeRef = useRef(0.8);
  const toastTimerRef = useRef(null);
  const autoPromptShownRef = useRef(false);

  // Unified Track Registry (local + RapidAPI YouTube Music tracks)
  const trackMapRef = useRef(null);
  if (!trackMapRef.current) {
    trackMapRef.current = buildInitialTrackMap();
  }
  const [, setTrackRegistryTick] = useState(0);

  // Hash route
  const [route, setRoute] = useState(() => parseHashRoute());

  // Persistent user library/auth state
  const [playlists, setPlaylists] = useState(() => readStorage("mg_playlists", []));
  const [favourites, setFavourites] = useState(() => readStorage("mg_favourites", []));
  const [savedAlbums, setSavedAlbums] = useState(() => readStorage("mg_saved_albums", []));
  const [likedCurated, setLikedCurated] = useState(() => readStorage("mg_liked_curated", []));
  const [recentlyPlayed, setRecentlyPlayed] = useState(() => readStorage("mg_recent", []));
  const [recentSearches, setRecentSearches] = useState(() =>
    readStorage("mg_recent_searches", [])
  );
  const [songDurations, setSongDurations] = useState(() =>
    readStorage("mg_durations", {})
  );
  const [user, setUser] = useState(() => readStorage("mg_user", null));

  // Search & UI layout state
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);
  const [rightPanelTab, setRightPanelTab] = useState("now"); // 'now' | 'queue'
  const [expandedTab, setExpandedTab] = useState(null); // null | 'player' | 'lyrics' | 'queue'

  // Audio / Video player & queue state
  const [queueIds, setQueueIds] = useState(() => localSongs.map((s) => s.id));
  const [currentSongId, setCurrentSongId] = useState(null);
  const [hasLoadedSong, setHasLoadedSong] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTrackLoading, setIsTrackLoading] = useState(false);
  const [playbackError, setPlaybackError] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isShuffling, setIsShuffling] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off"); // 'off' | 'all' | 'one'

  // Real Lyrics cache by videoId
  const [lyricsByVideoId, setLyricsByVideoId] = useState({});
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [lyricsError, setLyricsError] = useState(null);

  // Modals & toast state
  const [isCreatePlOpen, setIsCreatePlOpen] = useState(false);
  const [addPlTrackId, setAddPlTrackId] = useState(null);
  const [reopenAddAfterCreate, setReopenAddAfterCreate] = useState(null);
  const [authModal, setAuthModal] = useState({
    open: false,
    mode: "signin",
    reason: "welcome",
  });
  const [toast, setToast] = useState({ message: "", visible: false });

  const albums = useMemo(() => getAllAlbums(), []);
  const artists = useMemo(() => getAllArtists(), []);

  const persistRemoteTrackMetadata = useCallback((track) => {
    if (!track || track.source === "local" || !track.id) return;
    const cache = readStorage("mg_track_cache", {});
    cache[track.id] = { ...track, streamUrl: null };
    const keys = Object.keys(cache);
    if (keys.length > 160) {
      delete cache[keys[0]];
    }
    writeStorage("mg_track_cache", cache);
  }, []);

  const registerTracks = useCallback((trackList) => {
    if (!Array.isArray(trackList) || !trackList.length) return;
    let changed = false;
    trackList.forEach((t) => {
      if (t && t.id) {
        const prev = trackMapRef.current.get(t.id);
        if (!prev || prev.title !== t.title || prev.artwork !== t.artwork) {
          trackMapRef.current.set(t.id, { ...t, streamUrl: null });
          changed = true;
        }
        if (Number.isFinite(t.duration) && t.duration > 0) {
          setSongDurations((dPrev) =>
            dPrev[t.id] === t.duration ? dPrev : { ...dPrev, [t.id]: t.duration }
          );
        }
      }
    });
    if (changed) setTrackRegistryTick((n) => n + 1);
  }, []);

  const getTrackById = useCallback((id) => {
    if (id === null || id === undefined) return null;
    return trackMapRef.current.get(id) || null;
  }, []);

  // RapidAPI YouTube Music Trends hook
  const trendingState = useYtMusicTrends({ country: "IN", registerTracks });

  // Sync storage
  useEffect(() => writeStorage("mg_playlists", playlists), [playlists]);
  useEffect(() => writeStorage("mg_favourites", favourites), [favourites]);
  useEffect(() => writeStorage("mg_saved_albums", savedAlbums), [savedAlbums]);
  useEffect(() => writeStorage("mg_liked_curated", likedCurated), [likedCurated]);
  useEffect(() => writeStorage("mg_recent", recentlyPlayed), [recentlyPlayed]);
  useEffect(
    () => writeStorage("mg_recent_searches", recentSearches),
    [recentSearches]
  );
  useEffect(() => writeStorage("mg_durations", songDurations), [songDurations]);

  useEffect(() => {
    if (user) {
      writeStorage("mg_user", user);
    } else {
      try {
        localStorage.removeItem("mg_user");
      } catch {
        // Ignore
      }
    }
  }, [user]);

  // Hashchange listener
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      if (mainScrollRef.current) {
        mainScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((path) => {
    const clean = path.startsWith("/") ? path : `/${path}`;
    const targetHash = `#${clean}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(parseHashRoute());
    }
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  // Auto-show login modal a few seconds after visiting when logged out
  useEffect(() => {
    if (user || autoPromptShownRef.current) return;
    const timer = setTimeout(() => {
      if (autoPromptShownRef.current) return;
      autoPromptShownRef.current = true;
      setAuthModal((prev) =>
        prev.open ? prev : { open: true, mode: "signin", reason: "welcome" }
      );
    }, 3500);
    return () => clearTimeout(timer);
  }, [user]);

  const showToast = useCallback((message) => {
    setToast({ message, visible: true });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3200);
  }, []);

  const pwa = usePwaController({ onNotify: showToast });
  const handleInstallClick = pwa.triggerInstall;

  const requireAuth = useCallback(() => {
    if (user) return true;
    autoPromptShownRef.current = true;
    showToast("🔒 Song sunne ke liye pehle Login ya Account create karein!");
    setAuthModal({ open: true, mode: "signin", reason: "playback" });
    return false;
  }, [showToast, user]);

  // Provider Coordinator: Official YouTube IFrame Player or Local Catalog HTML5 Audio
  const startAudioBySong = useCallback(
    async (trackInput, customQueueIds = null) => {
      if (!trackInput) return;

      const track = trackInput;
      registerTracks([track]);

      if (track.source !== "local") {
        persistRemoteTrackMetadata(track);
      }

      if (Array.isArray(customQueueIds) && customQueueIds.length > 0) {
        setQueueIds(customQueueIds);
      }

      setCurrentSongId(track.id);
      setHasLoadedSong(true);
      setPlaybackError(null);
      setIsTrackLoading(true);
      setCurrentTime(0);
      setDuration(songDurations[track.id] || track.duration || 0);
      setProgressPct(0);
      activeSourceRef.current = track.source === "youtube" ? "youtube" : "local";

      // PROVIDER 1: YOUTUBE MUSIC (Official YouTube IFrame Player API)
      if (track.source === "youtube") {
        const audio = audioRef.current;
        if (audio) {
          audio.pause();
          audio.removeAttribute("src");
          audio.load();
        }

        if (track.isStreamable === false || !track.videoId) {
          setIsTrackLoading(false);
          setIsPlaying(false);
          const msg = "This video is unavailable or restricted.";
          setPlaybackError(msg);
          showToast(`⚠️ ${msg}`);
          return;
        }

        setRecentlyPlayed((prev) =>
          [track.id, ...prev.filter((id) => id !== track.id)].slice(0, 18)
        );

        ytControllerRef.current?.loadVideo(track.videoId);
        return;
      }

      // PROVIDER 2: LOCAL CATALOG (HTML5 Audio)
      ytControllerRef.current?.stop();

      const audio = audioRef.current;
      if (!audio) return;

      const streamUrl = track.src || null;
      if (!streamUrl) {
        setIsTrackLoading(false);
        setIsPlaying(false);
        const msg = "Audio source unavailable for this track.";
        setPlaybackError(msg);
        showToast(`⚠️ ${msg}`);
        return;
      }

      setRecentlyPlayed((prev) =>
        [track.id, ...prev.filter((id) => id !== track.id)].slice(0, 18)
      );

      audio.pause();
      audio.src = streamUrl;
      audio.volume = volume;
      audio.load();

      try {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          await playPromise;
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        setIsTrackLoading(false);
        setIsPlaying(false);
        if (err?.name === "NotAllowedError") {
          showToast("🔊 Browser autoplay paused — tap Play to start audio.");
        } else {
          const msg = "Unable to play this track right now.";
          setPlaybackError(msg);
          showToast(`⚠️ ${msg}`);
        }
      }
    },
    [
      persistRemoteTrackMetadata,
      registerTracks,
      showToast,
      songDurations,
      volume,
    ]
  );

  const playSong = useCallback(
    (indexOrTrack, customList = null) => {
      if (!requireAuth()) return;
      const track =
        typeof indexOrTrack === "number"
          ? localSongs[indexOrTrack]
          : indexOrTrack;
      if (!track) return;

      if (currentSongId === track.id && hasLoadedSong && !playbackError) {
        if (track.source === "youtube") {
          if (isPlaying) ytControllerRef.current?.pause();
          else ytControllerRef.current?.play();
          return;
        }
        if (audioRef.current) {
          if (audioRef.current.paused) audioRef.current.play().catch(() => {});
          else audioRef.current.pause();
          return;
        }
      }

      if (Array.isArray(customList) && customList.length > 0) {
        registerTracks(customList);
      }

      const nextQueueIds =
        Array.isArray(customList) && customList.length > 0
          ? customList.map((s) => s.id)
          : queueIds.includes(track.id)
            ? null
            : [track.id, ...queueIds.filter((id) => id !== track.id)];

      startAudioBySong(track, nextQueueIds);
    },
    [
      currentSongId,
      hasLoadedSong,
      isPlaying,
      playbackError,
      queueIds,
      registerTracks,
      requireAuth,
      startAudioBySong,
    ]
  );

  const playTrackList = useCallback(
    (trackList, startIndex = 0, shuffleStart = false) => {
      if (!requireAuth()) return;
      if (!trackList || !trackList.length) {
        showToast("Is collection mein abhi koi song nahi hai");
        return;
      }
      registerTracks(trackList);
      const ids = trackList.map((s) => s.id);
      let idx = startIndex;
      if (shuffleStart) {
        setIsShuffling(true);
        idx = Math.floor(Math.random() * trackList.length);
      }
      startAudioBySong(trackList[idx] || trackList[0], ids);
    },
    [registerTracks, requireAuth, showToast, startAudioBySong]
  );

  const togglePlayPause = useCallback(() => {
    if (!requireAuth()) return;
    if (!hasLoadedSong || !currentSongId) {
      const initialList =
        trendingState.trendingSongs.length > 0
          ? trendingState.trendingSongs
          : localSongs;
      registerTracks(initialList);
      startAudioBySong(
        initialList[0],
        initialList.map((s) => s.id)
      );
      return;
    }

    const activeTrack = getTrackById(currentSongId);
    if (playbackError && activeTrack) {
      startAudioBySong(activeTrack);
      return;
    }

    if (activeTrack?.source === "youtube") {
      if (isPlaying) ytControllerRef.current?.pause();
      else ytControllerRef.current?.play();
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [
    currentSongId,
    getTrackById,
    hasLoadedSong,
    isPlaying,
    playbackError,
    registerTracks,
    requireAuth,
    startAudioBySong,
    trendingState.trendingSongs,
  ]);

  const nextSong = useCallback(
    (manualTrigger = false) => {
      if (!requireAuth()) return;
      const activeQueue = queueIds.length
        ? queueIds
        : (trendingState.trendingSongs.length
            ? trendingState.trendingSongs
            : localSongs
          ).map((s) => s.id);

      if (!hasLoadedSong || !currentSongId) {
        const first = getTrackById(activeQueue[0]) || localSongs[0];
        startAudioBySong(first, activeQueue);
        return;
      }

      if (isShuffling) {
        const pool =
          activeQueue.length > 1
            ? activeQueue.filter((id) => id !== currentSongId)
            : activeQueue;
        const pickId = pool[Math.floor(Math.random() * pool.length)];
        const picked = getTrackById(pickId) || localSongs[0];
        startAudioBySong(picked);
        return;
      }

      const pos = activeQueue.indexOf(currentSongId);
      const nextPos = pos + 1;
      if (nextPos >= activeQueue.length) {
        if (repeatMode === "all" || manualTrigger) {
          const first = getTrackById(activeQueue[0]) || localSongs[0];
          startAudioBySong(first);
        } else {
          setIsPlaying(false);
        }
        return;
      }
      const nextTrack = getTrackById(activeQueue[nextPos]) || localSongs[0];
      startAudioBySong(nextTrack);
    },
    [
      currentSongId,
      getTrackById,
      hasLoadedSong,
      isShuffling,
      queueIds,
      repeatMode,
      requireAuth,
      startAudioBySong,
      trendingState.trendingSongs,
    ]
  );

  const prevSong = useCallback(() => {
    if (!requireAuth()) return;
    const activeQueue = queueIds.length ? queueIds : localSongs.map((s) => s.id);
    if (!hasLoadedSong || !currentSongId) {
      const first = getTrackById(activeQueue[0]) || localSongs[0];
      startAudioBySong(first, activeQueue);
      return;
    }

    const activeTrack = getTrackById(currentSongId);
    if (currentTime > 3) {
      if (activeTrack?.source === "youtube") {
        ytControllerRef.current?.seekTo(0);
      } else if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      setCurrentTime(0);
      setProgressPct(0);
      return;
    }

    const pos = activeQueue.indexOf(currentSongId);
    const prevPos = (pos - 1 + activeQueue.length) % activeQueue.length;
    const prevTrack = getTrackById(activeQueue[prevPos]) || localSongs[0];
    startAudioBySong(prevTrack);
  }, [
    currentSongId,
    currentTime,
    getTrackById,
    hasLoadedSong,
    queueIds,
    requireAuth,
    startAudioBySong,
  ]);

  const toggleShuffle = useCallback(() => {
    setIsShuffling((prev) => {
      const next = !prev;
      showToast(next ? "🔀 Shuffle ON" : "🔀 Shuffle OFF");
      return next;
    });
  }, [showToast]);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === "off") {
        showToast("🔁 Repeat All ON");
        return "all";
      }
      if (prev === "all") {
        showToast("🔂 Repeat One ON");
        return "one";
      }
      showToast("🔁 Repeat OFF");
      return "off";
    });
  }, [showToast]);

  const shufflePlay = useCallback(() => {
    const pool =
      trendingState.trendingSongs.length > 0
        ? trendingState.trendingSongs
        : localSongs;
    playTrackList(pool, 0, true);
  }, [playTrackList, trendingState.trendingSongs]);

  // Fetch real Lyrics when ExpandedPlayer opens on Lyrics tab for a YouTube track
  useEffect(() => {
    if (expandedTab !== "lyrics") return;
    const activeTrack = currentSongId ? getTrackById(currentSongId) : null;
    if (!activeTrack || activeTrack.source !== "youtube" || !activeTrack.videoId) {
      setLyricsError(null);
      setLyricsLoading(false);
      return;
    }

    const vid = activeTrack.videoId;
    if (lyricsByVideoId[vid]) {
      setLyricsError(null);
      return;
    }

    const controller = new AbortController();
    setLyricsLoading(true);
    setLyricsError(null);

    (async () => {
      try {
        const wp = await getYtMusicWatchPlaylist(vid, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        if (!wp.lyricsBrowseId) {
          setLyricsByVideoId((prev) => ({
            ...prev,
            [vid]: { lyrics: "", source: "", unavailable: true },
          }));
          return;
        }

        const lyr = await getYtMusicLyrics(wp.lyricsBrowseId, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        setLyricsByVideoId((prev) => ({
          ...prev,
          [vid]: lyr || { lyrics: "", source: "", unavailable: true },
        }));
      } catch (err) {
        if (err?.name !== "AbortError") {
          setLyricsError(err?.message || "Could not load lyrics.");
        }
      } finally {
        if (!controller.signal.aborted) setLyricsLoading(false);
      }
    })();

    return () => controller.abort();
  }, [currentSongId, expandedTab, getTrackById, lyricsByVideoId]);

  // Seek & Volume
  const startSeeking = useCallback(() => {
    isSeekingRef.current = true;
  }, []);

  const endSeeking = useCallback(() => {
    isSeekingRef.current = false;
  }, []);

  const handleSeekInput = useCallback(
    (pctValue) => {
      const pct = Math.max(0, Math.min(100, parseFloat(pctValue) || 0));
      setProgressPct(pct);

      const activeTrack = currentSongId ? getTrackById(currentSongId) : null;
      if (activeTrack?.source === "youtube") {
        const total = duration || activeTrack.duration || 0;
        if (total > 0) {
          const targetSec = (pct * total) / 100;
          setCurrentTime(targetSec);
          ytControllerRef.current?.seekTo(targetSec);
        }
        return;
      }

      const audio = audioRef.current;
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        const targetTime = (pct * audio.duration) / 100;
        setCurrentTime(targetTime);
        audio.currentTime = targetTime;
      }
    },
    [currentSongId, duration, getTrackById]
  );

  const handleVolumeChange = useCallback((val) => {
    const clamped = Math.max(0, Math.min(1, parseFloat(val) || 0));
    setVolume(clamped);
    if (clamped > 0) lastVolumeRef.current = clamped;
    if (audioRef.current) audioRef.current.volume = clamped;
    ytControllerRef.current?.setVolume(clamped);
  }, []);

  const toggleMute = useCallback(() => {
    setVolume((prev) => {
      const next =
        prev > 0 ? 0 : lastVolumeRef.current > 0 ? lastVolumeRef.current : 0.8;
      if (prev > 0) lastVolumeRef.current = prev;
      if (audioRef.current) audioRef.current.volume = next;
      ytControllerRef.current?.setVolume(next);
      return next;
    });
  }, []);

  // YouTube Player Sync Callbacks
  const registerYoutubeController = useCallback((ctrl) => {
    ytControllerRef.current = ctrl;
  }, []);

  const onYoutubeStateSync = useCallback(
    ({ playing, loading, duration: ytDur, currentTime: ytCur }) => {
      if (activeSourceRef.current !== "youtube") return;
      if (typeof loading === "boolean") setIsTrackLoading(loading);
      if (typeof playing === "boolean") {
        setIsPlaying(playing);
        if (playing) setPlaybackError(null);
      }
      if (Number.isFinite(ytDur) && ytDur > 0) {
        setDuration(ytDur);
        if (currentSongId) {
          setSongDurations((prev) =>
            prev[currentSongId] === ytDur ? prev : { ...prev, [currentSongId]: ytDur }
          );
        }
      }
      if (Number.isFinite(ytCur) && ytCur >= 0 && !isSeekingRef.current) {
        setCurrentTime(ytCur);
        const total = ytDur || duration || 0;
        if (total > 0) setProgressPct((ytCur / total) * 100);
      }
    },
    [currentSongId, duration]
  );

  const onYoutubeTimeSync = useCallback(
    (cur, dur) => {
      if (activeSourceRef.current !== "youtube") return;
      if (isSeekingRef.current) return;
      if (Number.isFinite(cur) && cur >= 0) {
        setCurrentTime(cur);
        const total = Number.isFinite(dur) && dur > 0 ? dur : duration;
        if (Number.isFinite(dur) && dur > 0 && dur !== duration) {
          setDuration(dur);
        }
        if (total > 0) {
          setProgressPct((cur / total) * 100);
        }
      }
    },
    [duration]
  );

  const onYoutubeEnded = useCallback(() => {
    if (activeSourceRef.current !== "youtube") return;
    if (repeatMode === "one") {
      ytControllerRef.current?.seekTo(0);
      ytControllerRef.current?.play();
      return;
    }
    nextSong(false);
  }, [nextSong, repeatMode]);

  const onYoutubeError = useCallback(
    (message) => {
      if (activeSourceRef.current !== "youtube") return;
      setIsTrackLoading(false);
      setIsPlaying(false);
      setPlaybackError(message);
      showToast(`⚠️ ${message}`);
    },
    [showToast]
  );

  // HTML5 Audio events (for Local tracks)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;

    const isAudioTrackActive = () => {
      const t = currentSongId ? getTrackById(currentSongId) : null;
      return t && t.source !== "youtube";
    };

    const onLoadStart = () => {
      if (hasLoadedSong && isAudioTrackActive()) setIsTrackLoading(true);
    };
    const onWaiting = () => {
      if (hasLoadedSong && isAudioTrackActive()) setIsTrackLoading(true);
    };
    const onCanPlay = () => {
      if (!isAudioTrackActive()) return;
      setIsTrackLoading(false);
      setPlaybackError(null);
    };
    const onPlaying = () => {
      if (!isAudioTrackActive()) return;
      setIsTrackLoading(false);
      setIsPlaying(true);
      setPlaybackError(null);
    };
    const onPlay = () => {
      if (isAudioTrackActive()) setIsPlaying(true);
    };
    const onPause = () => {
      if (isAudioTrackActive()) setIsPlaying(false);
    };
    const onLoadedMetadata = () => {
      if (!isAudioTrackActive()) return;
      setIsTrackLoading(false);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
        if (currentSongId !== null) {
          setSongDurations((prev) =>
            prev[currentSongId] === audio.duration
              ? prev
              : { ...prev, [currentSongId]: audio.duration }
          );
        }
      }
    };
    const onTimeUpdate = () => {
      if (isSeekingRef.current || !isAudioTrackActive()) return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setCurrentTime(audio.currentTime);
        setDuration(audio.duration);
        setProgressPct((audio.currentTime / audio.duration) * 100);
      }
    };
    const onError = () => {
      if (hasLoadedSong && isAudioTrackActive() && audio.getAttribute("src")) {
        setIsTrackLoading(false);
        setIsPlaying(false);
        const msg = "Audio failed to load for this track.";
        setPlaybackError(msg);
        showToast(`⚠️ ${msg}`);
      }
    };
    const onEnded = () => {
      if (!isAudioTrackActive()) return;
      if (repeatMode === "one") {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      nextSong(false);
    };

    audio.addEventListener("loadstart", onLoadStart);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("loadstart", onLoadStart);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
    };
  }, [
    currentSongId,
    getTrackById,
    hasLoadedSong,
    nextSong,
    repeatMode,
    showToast,
    volume,
  ]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsCreatePlOpen(false);
        setAddPlTrackId(null);
        setAuthModal((prev) => ({ ...prev, open: false }));
        setExpandedTab(null);
        pwa.closeInstallGuide();
        return;
      }

      if (isCreatePlOpen || addPlTrackId !== null || authModal.open) return;

      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const activeTrack = currentSongId ? getTrackById(currentSongId) : null;
      const audio = audioRef.current;

      if (e.code === "Space") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.code === "ArrowRight" && hasLoadedSong) {
        e.preventDefault();
        if (activeTrack?.source === "youtube") {
          const nextT = Math.min(duration || 9999, currentTime + 5);
          ytControllerRef.current?.seekTo(nextT);
        } else if (audio && Number.isFinite(audio.duration)) {
          audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
        }
      } else if (e.code === "ArrowLeft" && hasLoadedSong) {
        e.preventDefault();
        if (activeTrack?.source === "youtube") {
          ytControllerRef.current?.seekTo(Math.max(0, currentTime - 5));
        } else if (audio) {
          audio.currentTime = Math.max(0, audio.currentTime - 5);
        }
      } else if (e.code === "ArrowUp") {
        e.preventDefault();
        handleVolumeChange(Math.min(1, +(volume + 0.1).toFixed(2)));
      } else if (e.code === "ArrowDown") {
        e.preventDefault();
        handleVolumeChange(Math.max(0, +(volume - 0.1).toFixed(2)));
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [
    addPlTrackId,
    authModal.open,
    currentSongId,
    currentTime,
    duration,
    getTrackById,
    handleVolumeChange,
    hasLoadedSong,
    isCreatePlOpen,
    pwa,
    toggleMute,
    togglePlayPause,
    volume,
  ]);

  // Favourites & Playlists & Saved Albums
  const toggleFavourite = useCallback(
    (songId, trackObj = null) => {
      const track = trackObj || getTrackById(songId);
      if (track) {
        registerTracks([track]);
        persistRemoteTrackMetadata(track);
      }
      setFavourites((prev) => {
        const exists = prev.includes(songId);
        showToast(
          exists
            ? `Removed "${track?.title || "Song"}" from Liked Songs`
            : `💚 Added "${track?.title || "Song"}" to Liked Songs`
        );
        return exists ? prev.filter((id) => id !== songId) : [songId, ...prev];
      });
    },
    [getTrackById, persistRemoteTrackMetadata, registerTracks, showToast]
  );

  const toggleCurrentFavourite = useCallback(() => {
    if (!currentSongId) {
      showToast("🎵 Pehle koi song play karo!");
      return;
    }
    toggleFavourite(currentSongId);
  }, [currentSongId, showToast, toggleFavourite]);

  const toggleSavedAlbum = useCallback(
    (albumId) => {
      setSavedAlbums((prev) => {
        const exists = prev.includes(albumId);
        showToast(
          exists
            ? "Removed album from Your Library"
            : "💚 Saved album to Your Library"
        );
        return exists ? prev.filter((id) => id !== albumId) : [albumId, ...prev];
      });
    },
    [showToast]
  );

  const toggleLikedCurated = useCallback(
    (playlistId) => {
      setLikedCurated((prev) => {
        const exists = prev.includes(playlistId);
        showToast(
          exists
            ? "Removed playlist from Your Library"
            : "💚 Saved playlist to Your Library"
        );
        return exists
          ? prev.filter((id) => id !== playlistId)
          : [playlistId, ...prev];
      });
    },
    [showToast]
  );

  const createPlaylist = useCallback(
    (name) => {
      const trimmed = name.trim();
      if (!trimmed) {
        showToast("⚠️ Playlist ka naam likho!");
        return null;
      }
      const newPl = { id: Date.now(), name: trimmed, songs: [] };
      setPlaylists((prev) => [newPl, ...prev]);
      showToast(`🎵 "${trimmed}" playlist banayi gayi!`);
      return newPl;
    },
    [showToast]
  );

  const deletePlaylist = useCallback(
    (id) => {
      setPlaylists((prev) => prev.filter((p) => p.id !== id));
      showToast("🗑️ Playlist deleted");
      if (route.page === "playlist" && String(route.id) === String(id)) {
        navigate("/");
      }
    },
    [navigate, route, showToast]
  );

  const toggleSongInPlaylist = useCallback(
    (playlistId, songId) => {
      const track = getTrackById(songId);
      if (track) persistRemoteTrackMetadata(track);
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const alreadyIn = pl.songs.includes(songId);
          showToast(
            alreadyIn
              ? `Removed "${track?.title || "Song"}" from ${pl.name}`
              : `✅ Added "${track?.title || "Song"}" to ${pl.name}`
          );
          return {
            ...pl,
            songs: alreadyIn
              ? pl.songs.filter((id) => id !== songId)
              : [...pl.songs, songId],
          };
        })
      );
    },
    [getTrackById, persistRemoteTrackMetadata, showToast]
  );

  const removeSongFromPlaylist = useCallback(
    (playlistId, songId) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          showToast(`Removed from "${pl.name}"`);
          return { ...pl, songs: pl.songs.filter((id) => id !== songId) };
        })
      );
    },
    [showToast]
  );

  const openAddToPlaylistModal = useCallback(
    (trackOrIdOrIndex) => {
      if (trackOrIdOrIndex === null || trackOrIdOrIndex === undefined) return;
      if (typeof trackOrIdOrIndex === "object" && trackOrIdOrIndex.id) {
        registerTracks([trackOrIdOrIndex]);
        persistRemoteTrackMetadata(trackOrIdOrIndex);
        setAddPlTrackId(trackOrIdOrIndex.id);
        return;
      }
      if (typeof trackOrIdOrIndex === "number" && localSongs[trackOrIdOrIndex]) {
        setAddPlTrackId(localSongs[trackOrIdOrIndex].id);
        return;
      }
      setAddPlTrackId(trackOrIdOrIndex);
    },
    [persistRemoteTrackMetadata, registerTracks]
  );

  const recordSearchTerm = useCallback((term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        8
      )
    );
  }, []);

  const removeRecentSearch = useCallback((term) => {
    setRecentSearches((prev) => prev.filter((t) => t !== term));
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  const toggleRightPanel = useCallback(
    (tab = null) => {
      if (tab) {
        setRightPanelTab(tab);
        setIsRightPanelOpen((prev) =>
          prev && rightPanelTab === tab ? false : true
        );
      } else {
        setIsRightPanelOpen((prev) => !prev);
      }
    },
    [rightPanelTab]
  );

  const openExpandedPlayer = useCallback((tab = "player") => {
    setExpandedTab(tab);
  }, []);

  const closeExpandedPlayer = useCallback(() => {
    setExpandedTab(null);
  }, []);

  const shareCurrentView = useCallback(
    async (title) => {
      const url = window.location.href;
      try {
        if (navigator.share) {
          await navigator.share({ title: `${title} — Music Galaxy`, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        showToast(`🔗 Link copied for "${title}"`);
      } catch {
        showToast(`🔗 Share URL: ${url}`);
      }
    },
    [showToast]
  );

  const openAuthModal = useCallback(
    (mode, e) => {
      if (e) e.preventDefault();
      autoPromptShownRef.current = true;
      if (user?.name && mode === "signin") {
        showToast(`👋 Welcome back, ${user.name}!`);
        return;
      }
      setAuthModal({ open: true, mode, reason: "manual" });
    },
    [showToast, user]
  );

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const switchAuthMode = useCallback((mode) => {
    setAuthModal((prev) => ({ ...prev, mode }));
  }, []);

  const signUpWithEmail = useCallback(
    ({ name, email, password }) => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName) return { ok: false, error: "Apna poora naam likho." };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "Valid email address enter karo." };
      }
      if (password.length < 6) {
        return {
          ok: false,
          error: "Password kam se kam 6 characters ka hona chahiye.",
        };
      }

      const accounts = readStorage("mg_accounts", []);
      if (accounts.some((acc) => acc.email === cleanEmail)) {
        return {
          ok: false,
          error:
            "Is email se account pehle se bana hai — Sign In tab use karein.",
        };
      }

      const newAccount = {
        id: Date.now(),
        name: cleanName,
        email: cleanEmail,
        password,
      };
      writeStorage("mg_accounts", [...accounts, newAccount]);
      setUser({ name: cleanName, email: cleanEmail, provider: "email" });
      closeAuthModal();
      showToast(`🚀 Welcome ${cleanName}! Ab aap saare songs play kar sakte hain.`);
      return { ok: true };
    },
    [closeAuthModal, showToast]
  );

  const signInWithEmail = useCallback(
    ({ email, password }) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "Valid email address enter karo." };
      }
      if (!password) return { ok: false, error: "Password enter karo." };

      const accounts = readStorage("mg_accounts", []);
      const found = accounts.find((acc) => acc.email === cleanEmail);
      if (!found) {
        return {
          ok: false,
          error:
            "Account nahi mila! Niche 'Create Account' par click karke naya account banayein.",
        };
      }
      if (found.password !== password) {
        return { ok: false, error: "Galat password! Dobara try karein." };
      }

      setUser({ name: found.name, email: found.email, provider: "email" });
      closeAuthModal();
      showToast(`🎵 Welcome back, ${found.name}!`);
      return { ok: true };
    },
    [closeAuthModal, showToast]
  );

  const continueWithGoogle = useCallback(async () => {
    if (!GOOGLE_CLIENT_ID) {
      return {
        ok: false,
        needsConfig: true,
        error:
          "Google login abhi connect nahi hai. .env file mein VITE_GOOGLE_CLIENT_ID add karne ke baad yeh button live kaam karega.",
      };
    }

    try {
      const google = await loadGoogleGsiScript();
      return await new Promise((resolve) => {
        const tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: "openid email profile",
          callback: async (tokenResponse) => {
            if (tokenResponse?.error || !tokenResponse?.access_token) {
              resolve({
                ok: false,
                error: "Google sign-in cancel ya fail ho gaya.",
              });
              return;
            }
            try {
              const res = await fetch(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                {
                  headers: {
                    Authorization: `Bearer ${tokenResponse.access_token}`,
                  },
                }
              );
              if (!res.ok) throw new Error("Failed to fetch Google profile");
              const profile = await res.json();
              const signedInUser = {
                name: profile.name || profile.given_name || "Galaxy User",
                email: profile.email || "",
                picture: profile.picture || "",
                provider: "google",
              };
              setUser(signedInUser);
              closeAuthModal();
              showToast(`🚀 Signed in with Google as ${signedInUser.name}!`);
              resolve({ ok: true });
            } catch {
              resolve({
                ok: false,
                error: "Google profile fetch karne mein error aaya.",
              });
            }
          },
          error_callback: () => {
            resolve({
              ok: false,
              error: "Google popup close ho gaya ya block hua.",
            });
          },
        });
        tokenClient.requestAccessToken({ prompt: "select_account" });
      });
    } catch {
      return {
        ok: false,
        error:
          "Google Sign-In script load nahi ho paayi. Internet connection check karein.",
      };
    }
  }, [closeAuthModal, showToast]);

  const signOutUser = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    ytControllerRef.current?.stop();
    setHasLoadedSong(false);
    setCurrentSongId(null);
    setIsPlaying(false);
    setIsTrackLoading(false);
    setPlaybackError(null);
    setCurrentTime(0);
    setDuration(0);
    setProgressPct(0);
    setExpandedTab(null);
    setUser(null);
    showToast("👋 Signed out — songs play karne ke liye dubara login karein.");
  }, [showToast]);

  const currentSong = currentSongId ? getTrackById(currentSongId) : null;

  const mediaSeekTo = useCallback(
    (seconds) => {
      if (!hasLoadedSong || !currentSong) return;
      const clamped = Math.max(0, Number(seconds) || 0);
      if (currentSong.source === "youtube") {
        ytControllerRef.current?.seekTo(clamped);
      } else if (audioRef.current) {
        audioRef.current.currentTime = clamped;
      }
      setCurrentTime(clamped);
      if (duration > 0) {
        setProgressPct(Math.min(100, (clamped / duration) * 100));
      }
    },
    [currentSong, duration, hasLoadedSong]
  );

  const mediaPlay = useCallback(() => {
    if (!requireAuth()) return;
    if (!hasLoadedSong || !currentSong) {
      togglePlayPause();
      return;
    }
    if (currentSong.source === "youtube") {
      ytControllerRef.current?.play();
    } else if (audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
  }, [currentSong, hasLoadedSong, requireAuth, togglePlayPause]);

  const mediaPause = useCallback(() => {
    if (!hasLoadedSong || !currentSong) return;
    if (currentSong.source === "youtube") {
      ytControllerRef.current?.pause();
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [currentSong, hasLoadedSong]);

  useMediaSession({
    track: currentSong,
    hasLoadedSong,
    isPlaying,
    currentTime,
    duration,
    onPlay: mediaPlay,
    onPause: mediaPause,
    onPrevious: prevSong,
    onNext: () => nextSong(true),
    onSeekTo: mediaSeekTo,
  });

  const upNextTracks = useMemo(() => {
    const activeQueue = queueIds.length
      ? queueIds
      : localSongs.map((s) => s.id);
    const pos = currentSongId ? activeQueue.indexOf(currentSongId) : -1;
    const orderedIds =
      pos >= 0
        ? [...activeQueue.slice(pos + 1), ...activeQueue.slice(0, pos)]
        : activeQueue;
    return orderedIds.map((id) => getTrackById(id)).filter(Boolean);
  }, [currentSongId, getTrackById, queueIds]);

  const recentlyPlayedSongs = useMemo(
    () => recentlyPlayed.map((id) => getTrackById(id)).filter(Boolean),
    [getTrackById, recentlyPlayed]
  );

  const likedSongsList = useMemo(
    () => favourites.map((id) => getTrackById(id)).filter(Boolean),
    [favourites, getTrackById]
  );

  const value = {
    route,
    navigate,
    mainScrollRef,
    songs: localSongs,
    albums,
    artists,
    categories: BROWSE_CATEGORIES,
    curatedPlaylists: CURATED_PLAYLISTS,
    trendingState,
    registerTracks,
    getTrackById,
    playlists,
    favourites,
    likedSongsList,
    savedAlbums,
    likedCurated,
    recentlyPlayedSongs,
    recentSearches,
    songDurations,
    user,
    isGoogleConfigured: Boolean(GOOGLE_CLIENT_ID),
    searchQuery,
    setSearchQuery,
    recordSearchTerm,
    removeRecentSearch,
    clearRecentSearches,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    isRightPanelOpen,
    setIsRightPanelOpen,
    rightPanelTab,
    setRightPanelTab,
    toggleRightPanel,
    expandedTab,
    openExpandedPlayer,
    closeExpandedPlayer,
    currentSong,
    currentSongId,
    upNextTracks,
    hasLoadedSong,
    isPlaying,
    isTrackLoading,
    playbackError,
    currentTime,
    duration,
    progressPct,
    volume,
    isShuffling,
    repeatMode,
    lyricsByVideoId,
    lyricsLoading,
    lyricsError,
    isCreatePlOpen,
    setIsCreatePlOpen,
    addPlTrackId,
    setAddPlTrackId,
    openAddToPlaylistModal,
    setAddPlSongIndex: openAddToPlaylistModal,
    reopenAddAfterCreate,
    setReopenAddAfterCreate,
    authModal,
    toast,
    showToast,
    playSong,
    playTrackList,
    togglePlayPause,
    nextSong,
    prevSong,
    toggleShuffle,
    cycleRepeat,
    shufflePlay,
    startSeeking,
    endSeeking,
    handleSeekInput,
    handleVolumeChange,
    toggleMute,
    toggleFavourite,
    toggleCurrentFavourite,
    toggleSavedAlbum,
    toggleLikedCurated,
    createPlaylist,
    deletePlaylist,
    toggleSongInPlaylist,
    removeSongFromPlaylist,
    shareCurrentView,
    pwa,
    handleInstallClick,
    openAuthModal,
    closeAuthModal,
    switchAuthMode,
    signInWithEmail,
    signUpWithEmail,
    continueWithGoogle,
    signOutUser,
    registerYoutubeController,
    onYoutubeStateSync,
    onYoutubeTimeSync,
    onYoutubeEnded,
    onYoutubeError,
  };

  return (
    <GalaxyContext.Provider value={value}>
      <audio ref={audioRef} id="audio" preload="metadata" />
      {children}
    </GalaxyContext.Provider>
  );
}

export function useGalaxy() {
  const ctx = useContext(GalaxyContext);
  if (!ctx) throw new Error("useGalaxy must be used within a GalaxyProvider");
  return ctx;
}
