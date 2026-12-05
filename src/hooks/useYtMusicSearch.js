import { useCallback, useEffect, useRef, useState } from "react";
import { hasYtMusicApiKey } from "../services/ytMusic/ytMusicClient";
import { searchYtMusic } from "../services/ytMusic/ytMusicService";

const DEBOUNCE_MS = 450;

export function useYtMusicSearch(
  query,
  { enabled = true, lang = "en", registerTracks } = {}
) {
  const [debouncedQuery, setDebouncedQuery] = useState(query.trim());
  const [songs, setSongs] = useState([]);
  const [videos, setVideos] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  const abortRef = useRef(null);
  const registerRef = useRef(registerTracks);
  registerRef.current = registerTracks;

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || !enabled) {
      setDebouncedQuery("");
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [enabled, query]);

  useEffect(() => {
    if (!enabled || !debouncedQuery) {
      abortRef.current?.abort();
      setSongs([]);
      setVideos([]);
      setAllTracks([]);
      setAlbums([]);
      setArtists([]);
      setLoading(false);
      setError(null);
      return;
    }

    if (!hasYtMusicApiKey()) {
      setSongs([]);
      setVideos([]);
      setAllTracks([]);
      setAlbums([]);
      setArtists([]);
      setLoading(false);
      setError(
        "RapidAPI key is missing. Add VITE_RAPIDAPI_KEY to enable YouTube Music search."
      );
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    (async () => {
      try {
        const res = await searchYtMusic({
          query: debouncedQuery,
          lang,
          limit: 40,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        registerRef.current?.(res.allTracks);
        setSongs(res.songs);
        setVideos(res.videos);
        setAllTracks(res.allTracks);
        setAlbums(res.albums);
        setArtists(res.artists);
      } catch (err) {
        if (err?.name === "AbortError") return;
        setError(
          err?.message || "Search failed. Please try again in a moment."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, [debouncedQuery, enabled, lang, retryTick]);

  const retry = useCallback(() => setRetryTick((t) => t + 1), []);

  return {
    debouncedQuery,
    songs,
    videos,
    allTracks,
    albums,
    artists,
    loading,
    error,
    retry,
  };
}
