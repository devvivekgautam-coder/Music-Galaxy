import { useEffect, useRef } from "react";
import { useGalaxy } from "../context/GalaxyContext";
import {
  loadYoutubeIframeApi,
  mapYoutubePlayerError,
} from "../services/youtube/youtubeIframeApi";

/**
 * Silent background audio engine backed by the official YouTube IFrame Player API.
 * Keeps playback completely inside the main Music Galaxy player UI without rendering
 * any floating mini-video screen.
 */
export default function YouTubeAudioEngine() {
  const {
    currentSong,
    hasLoadedSong,
    isPlaying,
    volume,
    registerYoutubeController,
    onYoutubeStateSync,
    onYoutubeTimeSync,
    onYoutubeEnded,
    onYoutubeError,
  } = useGalaxy();

  const isYoutubeActive =
    hasLoadedSong &&
    currentSong?.source === "youtube" &&
    Boolean(currentSong?.videoId);

  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const initializingRef = useRef(false);
  const pendingVideoRef = useRef(null);
  const currentVideoIdRef = useRef(null);
  const wantPlayRef = useRef(false);
  const cuedRetryRef = useRef(false);

  currentVideoIdRef.current = currentSong?.videoId || null;

  const callbacksRef = useRef({
    onYoutubeStateSync,
    onYoutubeTimeSync,
    onYoutubeEnded,
    onYoutubeError,
    volume,
  });
  callbacksRef.current = {
    onYoutubeStateSync,
    onYoutubeTimeSync,
    onYoutubeEnded,
    onYoutubeError,
    volume,
  };

  // Preload YouTube IFrame API script on mount so first song click stays snappy
  useEffect(() => {
    loadYoutubeIframeApi().catch(() => {});
  }, []);

  // Initialize official YT.Player once when first YouTube track is played
  useEffect(() => {
    if (
      !isYoutubeActive ||
      playerRef.current ||
      initializingRef.current ||
      !hostRef.current
    ) {
      return;
    }

    initializingRef.current = true;
    const initialId =
      pendingVideoRef.current || currentVideoIdRef.current || "";
    if (!pendingVideoRef.current && initialId) {
      pendingVideoRef.current = initialId;
      wantPlayRef.current = true;
    }

    loadYoutubeIframeApi()
      .then((YT) => {
        if (!hostRef.current || playerRef.current) {
          initializingRef.current = false;
          return;
        }

        const targetId =
          pendingVideoRef.current || currentVideoIdRef.current || initialId;
        if (!targetId) {
          initializingRef.current = false;
          return;
        }

        playerRef.current = new YT.Player(hostRef.current, {
          videoId: targetId,
          width: "200",
          height: "200",
          playerVars: {
            autoplay: 1,
            playsinline: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            rel: 0,
            modestbranding: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              readyRef.current = true;
              initializingRef.current = false;

              const iframe = e.target.getIframe?.();
              if (iframe) {
                iframe.setAttribute("tabindex", "-1");
                iframe.setAttribute("aria-hidden", "true");
              }

              const vol = callbacksRef.current.volume;
              if (vol <= 0) {
                e.target.mute?.();
              } else {
                e.target.unMute?.();
                e.target.setVolume?.(Math.round(vol * 100));
              }

              const latestPending = pendingVideoRef.current;
              if (latestPending && latestPending !== targetId) {
                cuedRetryRef.current = false;
                if (wantPlayRef.current) {
                  e.target.loadVideoById(latestPending);
                } else {
                  e.target.cueVideoById(latestPending);
                }
              } else if (wantPlayRef.current) {
                e.target.playVideo?.();
              }
            },
            onStateChange: (e) => {
              const YTState = window.YT?.PlayerState;
              if (!YTState) return;

              if (e.data === YTState.BUFFERING) {
                if (wantPlayRef.current) {
                  callbacksRef.current.onYoutubeStateSync({
                    loading: true,
                  });
                }
              } else if (e.data === YTState.PLAYING) {
                cuedRetryRef.current = false;
                const dur = e.target.getDuration?.() || 0;
                const cur = e.target.getCurrentTime?.() || 0;
                callbacksRef.current.onYoutubeStateSync({
                  playing: true,
                  loading: false,
                  duration: dur,
                  currentTime: cur,
                });
              } else if (e.data === YTState.PAUSED) {
                callbacksRef.current.onYoutubeStateSync({
                  playing: false,
                  loading: false,
                });
              } else if (e.data === YTState.CUED) {
                if (wantPlayRef.current && !cuedRetryRef.current) {
                  cuedRetryRef.current = true;
                  e.target.playVideo?.();
                } else {
                  callbacksRef.current.onYoutubeStateSync({
                    playing: false,
                    loading: false,
                  });
                }
              } else if (e.data === YTState.ENDED) {
                callbacksRef.current.onYoutubeEnded();
              }
            },
            onError: (e) => {
              initializingRef.current = false;
              callbacksRef.current.onYoutubeError(
                mapYoutubePlayerError(e.data)
              );
            },
          },
        });
      })
      .catch((err) => {
        initializingRef.current = false;
        callbacksRef.current.onYoutubeError(
          err?.message || "Could not initialize YouTube audio engine."
        );
      });
  }, [isYoutubeActive]);

  // Register imperative controller with GalaxyContext
  useEffect(() => {
    registerYoutubeController({
      loadVideo: (videoId) => {
        pendingVideoRef.current = videoId;
        wantPlayRef.current = true;
        cuedRetryRef.current = false;
        if (readyRef.current && playerRef.current?.loadVideoById) {
          playerRef.current.loadVideoById(videoId);
        }
      },
      play: () => {
        wantPlayRef.current = true;
        if (readyRef.current && playerRef.current?.playVideo) {
          playerRef.current.playVideo();
        }
      },
      pause: () => {
        wantPlayRef.current = false;
        if (readyRef.current && playerRef.current?.pauseVideo) {
          playerRef.current.pauseVideo();
        }
      },
      stop: () => {
        pendingVideoRef.current = null;
        wantPlayRef.current = false;
        cuedRetryRef.current = false;
        if (readyRef.current && playerRef.current?.stopVideo) {
          playerRef.current.stopVideo();
        }
      },
      seekTo: (seconds) => {
        if (readyRef.current && playerRef.current?.seekTo) {
          playerRef.current.seekTo(seconds, true);
        }
      },
      setVolume: (vol01) => {
        if (!readyRef.current || !playerRef.current) return;
        if (vol01 <= 0) {
          playerRef.current.mute?.();
        } else {
          playerRef.current.unMute?.();
          playerRef.current.setVolume?.(Math.round(vol01 * 100));
        }
      },
    });
  }, [registerYoutubeController]);

  // Keep player volume in sync once ready
  useEffect(() => {
    if (!readyRef.current || !playerRef.current) return;
    if (volume <= 0) {
      playerRef.current.mute?.();
    } else {
      playerRef.current.unMute?.();
      playerRef.current.setVolume?.(Math.round(volume * 100));
    }
  }, [volume]);

  // Poll playback progress smoothly while playing
  useEffect(() => {
    if (!isYoutubeActive || !isPlaying) return;
    const id = setInterval(() => {
      if (!readyRef.current || !playerRef.current?.getCurrentTime) return;
      const cur = playerRef.current.getCurrentTime() || 0;
      const dur = playerRef.current.getDuration?.() || 0;
      callbacksRef.current.onYoutubeTimeSync(cur, dur);
    }, 450);
    return () => clearInterval(id);
  }, [isPlaying, isYoutubeActive]);

  // Cleanup player on full unmount
  useEffect(() => {
    return () => {
      if (playerRef.current?.destroy) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
      }
      playerRef.current = null;
      readyRef.current = false;
      initializingRef.current = false;
    };
  }, []);

  return (
    <div className="sp-yt-audio-engine" aria-hidden="true">
      <div ref={hostRef} />
    </div>
  );
}
