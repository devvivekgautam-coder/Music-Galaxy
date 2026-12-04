import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { songs, TRENDING_IDS } from "../data/songs";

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
  if (!Number.isFinite(t) || t < 0) return "0:00";
  const m = Math.floor(t / 60);
  const s = String(Math.floor(t % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

export function GalaxyProvider({ children }) {
  const audioRef = useRef(null);
  const isSeekingRef = useRef(false);
  const lastVolumeRef = useRef(0.8);
  const toastTimerRef = useRef(null);
  const deferredInstallRef = useRef(null);
  const autoPromptShownRef = useRef(false);

  // Persistent user library/auth state
  const [playlists, setPlaylists] = useState(() => readStorage("mg_playlists", []));
  const [favourites, setFavourites] = useState(() => readStorage("mg_favourites", []));
  const [user, setUser] = useState(() => readStorage("mg_user", null));

  // Navigation & filtering state
  const [activeView, setActiveView] = useState({ type: "all", playlistId: null });
  const [artistFilter, setArtistFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Audio player state
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [hasLoadedSong, setHasLoadedSong] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isShuffling, setIsShuffling] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off"); // 'off' | 'all' | 'one'

  // Modals & toast state
  const [isCreatePlOpen, setIsCreatePlOpen] = useState(false);
  const [addPlSongIndex, setAddPlSongIndex] = useState(null);
  const [reopenAddAfterCreate, setReopenAddAfterCreate] = useState(null);
  const [authModal, setAuthModal] = useState({
    open: false,
    mode: "signin",
    reason: "welcome",
  });
  const [toast, setToast] = useState({ message: "", visible: false });

  // Sync storage
  useEffect(() => {
    writeStorage("mg_playlists", playlists);
  }, [playlists]);

  useEffect(() => {
    writeStorage("mg_favourites", favourites);
  }, [favourites]);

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

  // Body class for player bar spacing
  useEffect(() => {
    document.body.classList.toggle("player-visible", hasLoadedSong);
    return () => document.body.classList.remove("player-visible");
  }, [hasLoadedSong]);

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

  // PWA install prompt listener
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      deferredInstallRef.current = e;
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  const showToast = useCallback((message) => {
    setToast({ message, visible: true });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2800);
  }, []);

  const scrollToMain = useCallback(() => {
    const target = document.getElementById("mainGrid");
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Auth Gate: prevents any playback until user logs in
  const requireAuth = useCallback(() => {
    if (user) return true;
    autoPromptShownRef.current = true;
    showToast("🔒 Song sunne ke liye pehle Login ya Account create karein!");
    setAuthModal({ open: true, mode: "signin", reason: "playback" });
    return false;
  }, [showToast, user]);

  // Playback core
  const playSong = useCallback(
    (index) => {
      if (!requireAuth()) return;
      if (index < 0 || index >= songs.length) return;
      const song = songs[index];
      const audio = audioRef.current;
      if (!audio) return;

      setCurrentIndex(index);
      setHasLoadedSong(true);
      setCurrentTime(0);
      setDuration(0);
      setProgressPct(0);

      audio.src = song.src;
      audio.volume = volume;
      audio.load();

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          if (err && err.name !== "AbortError") {
            setIsPlaying(false);
          }
        });
      }
    },
    [requireAuth, volume]
  );

  const togglePlayPause = useCallback(() => {
    if (!requireAuth()) return;
    if (!hasLoadedSong) {
      playSong(0);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [hasLoadedSong, playSong, requireAuth]);

  const nextSong = useCallback(
    (manualTrigger = false) => {
      if (!requireAuth()) return;
      if (!hasLoadedSong) {
        playSong(0);
        return;
      }
      if (isShuffling) {
        let r = Math.floor(Math.random() * songs.length);
        while (r === currentIndex && songs.length > 1) {
          r = Math.floor(Math.random() * songs.length);
        }
        playSong(r);
        return;
      }
      const nextIdx = currentIndex + 1;
      if (nextIdx >= songs.length) {
        if (repeatMode === "all" || manualTrigger) {
          playSong(0);
        } else {
          setIsPlaying(false);
        }
        return;
      }
      playSong(nextIdx);
    },
    [currentIndex, hasLoadedSong, isShuffling, playSong, repeatMode, requireAuth]
  );

  const prevSong = useCallback(() => {
    if (!requireAuth()) return;
    if (!hasLoadedSong) {
      playSong(0);
      return;
    }
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const prevIdx = (currentIndex - 1 + songs.length) % songs.length;
    playSong(prevIdx);
  }, [currentIndex, hasLoadedSong, playSong, requireAuth]);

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
    if (!requireAuth()) return;
    setIsShuffling(true);
    playSong(Math.floor(Math.random() * songs.length));
    scrollToMain();
  }, [playSong, requireAuth, scrollToMain]);

  // Seek & Volume controls
  const startSeeking = useCallback(() => {
    isSeekingRef.current = true;
  }, []);

  const endSeeking = useCallback(() => {
    isSeekingRef.current = false;
  }, []);

  const handleSeekInput = useCallback((pctValue) => {
    const pct = Math.max(0, Math.min(100, parseFloat(pctValue) || 0));
    setProgressPct(pct);
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      const targetTime = (pct * audio.duration) / 100;
      setCurrentTime(targetTime);
      audio.currentTime = targetTime;
    }
  }, []);

  const handleVolumeChange = useCallback((val) => {
    const clamped = Math.max(0, Math.min(1, parseFloat(val) || 0));
    setVolume(clamped);
    if (clamped > 0) lastVolumeRef.current = clamped;
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setVolume((prev) => {
      const next = prev > 0 ? 0 : lastVolumeRef.current > 0 ? lastVolumeRef.current : 0.8;
      if (prev > 0) lastVolumeRef.current = prev;
      if (audioRef.current) audioRef.current.volume = next;
      return next;
    });
  }, []);

  // Audio element events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onTimeUpdate = () => {
      if (isSeekingRef.current) return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setCurrentTime(audio.currentTime);
        setDuration(audio.duration);
        setProgressPct((audio.currentTime / audio.duration) * 100);
      }
    };
    const onError = () => {
      if (hasLoadedSong) {
        showToast("⚠️ Audio load nahi ho paaya, next song try karein");
        setIsPlaying(false);
      }
    };
    const onEnded = () => {
      if (repeatMode === "one") {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      nextSong(false);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
    };
  }, [hasLoadedSong, nextSong, repeatMode, showToast, volume]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsCreatePlOpen(false);
        setAddPlSongIndex(null);
        setAuthModal((prev) => ({ ...prev, open: false }));
        return;
      }

      if (isCreatePlOpen || addPlSongIndex !== null || authModal.open) return;

      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      const audio = audioRef.current;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlayPause();
      } else if (
        e.code === "ArrowRight" &&
        hasLoadedSong &&
        audio &&
        Number.isFinite(audio.duration)
      ) {
        e.preventDefault();
        audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
      } else if (e.code === "ArrowLeft" && hasLoadedSong && audio) {
        e.preventDefault();
        audio.currentTime = Math.max(0, audio.currentTime - 5);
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
    addPlSongIndex,
    authModal.open,
    handleVolumeChange,
    hasLoadedSong,
    isCreatePlOpen,
    toggleMute,
    togglePlayPause,
    volume,
  ]);

  // Favourites & Playlists actions
  const toggleFavourite = useCallback(
    (songId) => {
      const song = songs.find((s) => s.id === songId);
      setFavourites((prev) => {
        const exists = prev.includes(songId);
        showToast(
          exists
            ? `💔 Removed "${song?.title || "Song"}" from Favourites`
            : `❤️ Added "${song?.title || "Song"}" to Favourites`
        );
        return exists ? prev.filter((id) => id !== songId) : [...prev, songId];
      });
    },
    [showToast]
  );

  const toggleCurrentFavourite = useCallback(() => {
    if (currentIndex < 0 || !songs[currentIndex]) {
      showToast("🎵 Pehle koi song play karo!");
      return;
    }
    toggleFavourite(songs[currentIndex].id);
  }, [currentIndex, showToast, toggleFavourite]);

  const createPlaylist = useCallback(
    (name) => {
      const trimmed = name.trim();
      if (!trimmed) {
        showToast("⚠️ Playlist ka naam likho!");
        return null;
      }
      const newPl = { id: Date.now(), name: trimmed, songs: [] };
      setPlaylists((prev) => [...prev, newPl]);
      showToast(`🎵 "${trimmed}" playlist banayi gayi!`);
      return newPl;
    },
    [showToast]
  );

  const deletePlaylist = useCallback(
    (id) => {
      setPlaylists((prev) => prev.filter((p) => p.id !== id));
      showToast("🗑️ Playlist delete kar di gayi");
      setActiveView((prev) =>
        prev.type === "playlist" && prev.playlistId === id
          ? { type: "all", playlistId: null }
          : prev
      );
    },
    [showToast]
  );

  const toggleSongInPlaylist = useCallback(
    (playlistId, songId) => {
      const song = songs.find((s) => s.id === songId);
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const alreadyIn = pl.songs.includes(songId);
          showToast(
            alreadyIn
              ? `Removed "${song?.title || "Song"}" from ${pl.name}`
              : `✅ Added "${song?.title || "Song"}" to ${pl.name}`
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
    [showToast]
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

  // Navigation helpers
  const showAllSongs = useCallback(() => {
    setSearchQuery("");
    setArtistFilter("all");
    setActiveView({ type: "all", playlistId: null });
  }, []);

  const showTrending = useCallback(() => {
    setSearchQuery("");
    setActiveView({ type: "trending", playlistId: null });
  }, []);

  const showLibrary = useCallback(() => {
    setSearchQuery("");
    setActiveView({ type: "library", playlistId: null });
  }, []);

  const showFavourites = useCallback(() => {
    setSearchQuery("");
    setActiveView({ type: "favourites", playlistId: null });
  }, []);

  const showPlaylist = useCallback((playlistId) => {
    setSearchQuery("");
    setActiveView({ type: "playlist", playlistId });
  }, []);

  const selectArtistFilter = useCallback((query) => {
    setSearchQuery("");
    setActiveView({ type: "all", playlistId: null });
    setArtistFilter(query);
  }, []);

  const goHome = useCallback(
    (e) => {
      if (e) e.preventDefault();
      showAllSongs();
      scrollToMain();
    },
    [scrollToMain, showAllSongs]
  );

  // Auth & Install
  const handleInstallClick = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      if (deferredInstallRef.current) {
        deferredInstallRef.current.prompt();
        const choice = await deferredInstallRef.current.userChoice;
        deferredInstallRef.current = null;
        if (choice.outcome === "accepted") {
          showToast("🚀 Music Galaxy install ho raha hai!");
        }
        return;
      }
      showToast("📱 Browser menu → 'Add to Home Screen' / 'Install App' use karein!");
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
      if (!cleanName) {
        return { ok: false, error: "Apna poora naam likho." };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "Valid email address enter karo." };
      }
      if (password.length < 6) {
        return { ok: false, error: "Password kam se kam 6 characters ka hona chahiye." };
      }

      const accounts = readStorage("mg_accounts", []);
      if (accounts.some((acc) => acc.email === cleanEmail)) {
        return {
          ok: false,
          error: "Is email se account pehle se bana hai — Sign In tab use karein.",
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
      if (!password) {
        return { ok: false, error: "Password enter karo." };
      }

      const accounts = readStorage("mg_accounts", []);
      const found = accounts.find((acc) => acc.email === cleanEmail);
      if (!found) {
        return {
          ok: false,
          error: "Account nahi mila! Niche 'Create Account' par click karke naya account banayein.",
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
              const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                headers: {
                  Authorization: `Bearer ${tokenResponse.access_token}`,
                },
              });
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
        error: "Google Sign-In script load nahi ho paayi. Internet connection check karein.",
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
    setHasLoadedSong(false);
    setCurrentIndex(-1);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setProgressPct(0);
    setUser(null);
    showToast("👋 Signed out — songs play karne ke liye dubara login karein.");
  }, [showToast]);

  // Derived displayed songs + header metadata
  const viewData = useMemo(() => {
    const trimmedSearch = searchQuery.trim();
    if (trimmedSearch) {
      const q = trimmedSearch.toLowerCase();
      const list = songs.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q)
      );
      return {
        title: `Search: "${trimmedSearch}"`,
        subtitle: `${list.length} ${list.length === 1 ? "result" : "results"} found`,
        showFilters: false,
        list,
        emptyMsg: "Koi bhi song nahi mila 😢",
      };
    }

    if (activeView.type === "trending") {
      const list = TRENDING_IDS.map((id) => songs.find((s) => s.id === id)).filter(Boolean);
      return {
        title: "Trending Now",
        subtitle: "Sabse zyada bajne wale cosmic hits",
        showFilters: false,
        list,
        emptyMsg: "Koi bhi song nahi mila 😢",
      };
    }

    if (activeView.type === "library") {
      const list = [...songs].sort((a, b) => a.title.localeCompare(b.title));
      return {
        title: "Library A–Z",
        subtitle: `${songs.length} tracks sorted alphabetically`,
        showFilters: false,
        list,
        emptyMsg: "Koi bhi song nahi mila 😢",
      };
    }

    if (activeView.type === "favourites") {
      const list = favourites.map((id) => songs.find((s) => s.id === id)).filter(Boolean);
      return {
        title: "Favourites",
        subtitle: `${list.length} liked ${list.length === 1 ? "song" : "songs"}`,
        showFilters: false,
        list,
        emptyMsg:
          "Abhi koi favourite song nahi hai ❤️ — kisi bhi song pe heart click karo!",
      };
    }

    if (activeView.type === "playlist") {
      const pl = playlists.find((p) => p.id === activeView.playlistId);
      const list = pl
        ? pl.songs.map((sid) => songs.find((s) => s.id === sid)).filter(Boolean)
        : [];
      return {
        title: pl ? pl.name : "Playlist",
        subtitle: `${list.length} ${list.length === 1 ? "song" : "songs"} in playlist`,
        showFilters: false,
        list,
        emptyMsg:
          "Is playlist mein abhi koi song nahi hai 🎵 — song card ke + icon se add karo!",
      };
    }

    const filtered =
      artistFilter === "all"
        ? songs
        : songs.filter((s) =>
            s.artist.toLowerCase().includes(artistFilter.toLowerCase())
          );

    return {
      title: artistFilter === "all" ? "All Songs" : `${artistFilter} Hits`,
      subtitle:
        artistFilter === "all"
          ? user
            ? "Bajne do, rokna mat"
            : "🔒 Songs play karne ke liye Login karein"
          : `${filtered.length} songs`,
      showFilters: true,
      list: filtered,
      emptyMsg: "Koi bhi song nahi mila 😢",
    };
  }, [activeView, artistFilter, favourites, playlists, searchQuery, user]);

  const currentSong = currentIndex >= 0 ? songs[currentIndex] : null;

  const value = {
    playlists,
    favourites,
    user,
    isGoogleConfigured: Boolean(GOOGLE_CLIENT_ID),
    activeView,
    artistFilter,
    searchQuery,
    setSearchQuery,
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
    isCreatePlOpen,
    setIsCreatePlOpen,
    addPlSongIndex,
    setAddPlSongIndex,
    reopenAddAfterCreate,
    setReopenAddAfterCreate,
    authModal,
    toast,
    viewData,
    showToast,
    scrollToMain,
    playSong,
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
    createPlaylist,
    deletePlaylist,
    toggleSongInPlaylist,
    removeSongFromPlaylist,
    showAllSongs,
    showTrending,
    showLibrary,
    showFavourites,
    showPlaylist,
    selectArtistFilter,
    goHome,
    handleInstallClick,
    openAuthModal,
    closeAuthModal,
    switchAuthMode,
    signInWithEmail,
    signUpWithEmail,
    continueWithGoogle,
    signOutUser,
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
