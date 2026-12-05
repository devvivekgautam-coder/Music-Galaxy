import { useCallback, useEffect, useRef, useState } from "react";
import { hasYtMusicApiKey } from "../services/ytMusic/ytMusicClient";
import {
  getYtMusicTrends,
  searchYtMusic,
} from "../services/ytMusic/ytMusicService";

export function useYtMusicTrends({ country = "IN", registerTracks } = {}) {
  const [trendingSongs, setTrendingSongs] = useState([]);
  const [trendingArtists, setTrendingArtists] = useState([]);
  const [videoCharts, setVideoCharts] = useState([]);
  const [languageCharts, setLanguageCharts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  const registerRef = useRef(registerTracks);
  registerRef.current = registerTracks;

  useEffect(() => {
    if (!hasYtMusicApiKey()) {
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    (async () => {
      try {
        // Sequential requests automatically spaced by ytMusicClient rate limiter
        const trendsRes = await getYtMusicTrends({
          country,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        setTrendingArtists(trendsRes.artists);
        setVideoCharts(trendsRes.videoCharts);
        setLanguageCharts(trendsRes.languageCharts);

        const searchRes = await searchYtMusic({
          query: "Bollywood Bhojpuri Punjabi Top Hits",
          lang: "en",
          limit: 20,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        registerRef.current?.(searchRes.allTracks);
        setTrendingSongs(searchRes.allTracks);
      } catch (err) {
        if (err?.name === "AbortError") return;
        setError(
          err?.message || "Could not load YouTube Music trends right now."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, [country, retryTick]);

  const retry = useCallback(() => setRetryTick((t) => t + 1), []);

  return {
    trendingSongs,
    trendingArtists,
    videoCharts,
    languageCharts,
    loading,
    error,
    retry,
  };
}
