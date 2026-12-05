import { useEffect, useRef } from "react";

function resolveArtworkUrl(src) {
  if (!src || typeof window === "undefined") return "";
  try {
    return new URL(src, window.location.href).href;
  } catch {
    return src;
  }
}

/**
 * Synchronizes active playback metadata, playbackState, position state,
 * and lock-screen/media-key controls with the browser Media Session API.
 */
export function useMediaSession({
  track,
  hasLoadedSong,
  isPlaying,
  currentTime,
  duration,
  onPlay,
  onPause,
  onPrevious,
  onNext,
  onSeekTo,
}) {
  const handlersRef = useRef({
    onPlay,
    onPause,
    onPrevious,
    onNext,
    onSeekTo,
    currentTime,
    duration,
  });

  handlersRef.current = {
    onPlay,
    onPause,
    onPrevious,
    onNext,
    onSeekTo,
    currentTime,
    duration,
  };

  // Register Media Session action handlers once and clean up on unmount
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }

    const ms = navigator.mediaSession;
    const setHandler = (action, fn) => {
      try {
        ms.setActionHandler(action, fn);
      } catch {
        // Ignore unsupported actions on older browsers
      }
    };

    setHandler("play", () => handlersRef.current.onPlay?.());
    setHandler("pause", () => handlersRef.current.onPause?.());
    setHandler("previoustrack", () => handlersRef.current.onPrevious?.());
    setHandler("nexttrack", () => handlersRef.current.onNext?.());
    setHandler("seekto", (details) => {
      if (Number.isFinite(details?.seekTime)) {
        handlersRef.current.onSeekTo?.(Math.max(0, details.seekTime));
      }
    });
    setHandler("seekbackward", (details) => {
      const offset = details?.seekOffset || 10;
      handlersRef.current.onSeekTo?.(
        Math.max(0, (handlersRef.current.currentTime || 0) - offset)
      );
    });
    setHandler("seekforward", (details) => {
      const offset = details?.seekOffset || 10;
      const total = handlersRef.current.duration || Infinity;
      handlersRef.current.onSeekTo?.(
        Math.min(total, (handlersRef.current.currentTime || 0) + offset)
      );
    });

    return () => {
      [
        "play",
        "pause",
        "previoustrack",
        "nexttrack",
        "seekto",
        "seekbackward",
        "seekforward",
      ].forEach((action) => setHandler(action, null));
    };
  }, []);

  // Update metadata when active track changes
  useEffect(() => {
    if (
      typeof navigator === "undefined" ||
      !("mediaSession" in navigator) ||
      typeof window.MediaMetadata === "undefined"
    ) {
      return;
    }

    if (!track || !hasLoadedSong) {
      navigator.mediaSession.metadata = null;
      return;
    }

    const artworkUrl = resolveArtworkUrl(track.cover || track.artwork);
    const artwork = artworkUrl
      ? [
          { src: artworkUrl, sizes: "192x192", type: "image/jpeg" },
          { src: artworkUrl, sizes: "512x512", type: "image/jpeg" },
        ]
      : [];

    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: track.title || "Music Galaxy",
        artist: track.artist || "Music Galaxy",
        album: track.album || "Music Galaxy",
        artwork,
      });
    } catch {
      // Ignore MediaMetadata errors on partial implementations
    }
  }, [hasLoadedSong, track]);

  // Update playbackState
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }
    try {
      navigator.mediaSession.playbackState = !hasLoadedSong
        ? "none"
        : isPlaying
          ? "playing"
          : "paused";
    } catch {
      // Ignore
    }
  }, [hasLoadedSong, isPlaying]);

  // Sync position state safely
  useEffect(() => {
    if (
      typeof navigator === "undefined" ||
      !("mediaSession" in navigator) ||
      typeof navigator.mediaSession.setPositionState !== "function"
    ) {
      return;
    }
    if (!hasLoadedSong || !Number.isFinite(duration) || duration <= 0) return;

    const clampedPos = Math.min(
      duration,
      Math.max(0, Number.isFinite(currentTime) ? currentTime : 0)
    );

    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: 1,
        position: clampedPos,
      });
    } catch {
      // Ignore invalid position state errors
    }
  }, [currentTime, duration, hasLoadedSong]);
}
