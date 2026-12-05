const RAPIDAPI_KEY = (import.meta.env.VITE_RAPIDAPI_KEY || "").trim();
const RAPIDAPI_HOST = (
  import.meta.env.VITE_RAPIDAPI_HOST ||
  "youtube-music-api-detailed.p.rapidapi.com"
).trim();

const CACHE_TTL_MS = 3 * 60 * 1000;
const MIN_REQUEST_INTERVAL_MS = 1150;

const responseCache = new Map();
const inflightRequests = new Map();

let queueTail = Promise.resolve();
let lastRequestAt = 0;

export class YtMusicApiError extends Error {
  constructor(message, { status = 0, code = "YTM_ERROR" } = {}) {
    super(message);
    this.name = "YtMusicApiError";
    this.status = status;
    this.code = code;
  }
}

export function hasYtMusicApiKey() {
  return Boolean(RAPIDAPI_KEY);
}

function buildRapidUrl(path, params = {}) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`https://${RAPIDAPI_HOST}${cleanPath}`);

  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      url.searchParams.set(key, String(val));
    }
  });

  return url.toString();
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const id = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(id);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function scheduleRateLimited(task, signal) {
  const run = async () => {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    const elapsed = Date.now() - lastRequestAt;
    if (elapsed < MIN_REQUEST_INTERVAL_MS) {
      await sleep(MIN_REQUEST_INTERVAL_MS - elapsed, signal);
    }
    lastRequestAt = Date.now();
    return task();
  };

  const next = queueTail.then(run, run);
  queueTail = next.catch(() => {});
  return next;
}

function mapRapidError(status, payload) {
  const msg = String(payload?.message || "").toLowerCase();

  if (status === 401 || status === 403 || msg.includes("not subscribed")) {
    return new YtMusicApiError(
      "RapidAPI key is invalid or not subscribed to youtube-music-api-detailed.",
      { status, code: "UNAUTHORIZED" }
    );
  }
  if (status === 429 || msg.includes("rate limit")) {
    return new YtMusicApiError(
      "API rate limit reached. Please wait a couple of seconds and retry.",
      { status, code: "RATE_LIMIT" }
    );
  }
  if (status === 404) {
    return new YtMusicApiError("Requested music item was not found.", {
      status,
      code: "NOT_FOUND",
    });
  }
  return new YtMusicApiError(
    "Unable to reach the music service right now. Please try again.",
    { status, code: "SERVER_ERROR" }
  );
}

async function rawRapidFetch(url, { signal, timeoutMs = 20000 } = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const onExternalAbort = () => controller.abort();

  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        accept: "application/json",
        "x-rapidapi-host": RAPIDAPI_HOST,
        "x-rapidapi-key": RAPIDAPI_KEY,
        "x-rapidapi-ua": "RapidAPI-Playground",
      },
      signal: controller.signal,
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw mapRapidError(res.status, json);
    }
    return json;
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    if (err instanceof YtMusicApiError) throw err;
    throw new YtMusicApiError(
      "Network connection issue while loading music. Please check your internet.",
      { code: "NETWORK_ERROR" }
    );
  } finally {
    clearTimeout(timeoutId);
    if (signal) signal.removeEventListener("abort", onExternalAbort);
  }
}

export async function ytMusicGet(
  path,
  { params = {}, signal, useCache = true } = {}
) {
  if (!RAPIDAPI_KEY) {
    throw new YtMusicApiError(
      "RapidAPI key is missing. Add VITE_RAPIDAPI_KEY to enable music search & trends.",
      { status: 0, code: "MISSING_API_KEY" }
    );
  }

  const url = buildRapidUrl(path, params);

  if (useCache && responseCache.has(url)) {
    const cached = responseCache.get(url);
    if (Date.now() - cached.ts < CACHE_TTL_MS) {
      return cached.data;
    }
    responseCache.delete(url);
  }

  if (inflightRequests.has(url)) {
    return inflightRequests.get(url);
  }

  const requestPromise = (async () => {
    try {
      const data = await scheduleRateLimited(
        () => rawRapidFetch(url, { signal }),
        signal
      );
      if (useCache && data !== null && data !== undefined) {
        responseCache.set(url, { ts: Date.now(), data });
      }
      return data;
    } catch (err) {
      if (err instanceof YtMusicApiError && err.code === "RATE_LIMIT") {
        await sleep(1500, signal);
        const retryData = await scheduleRateLimited(
          () => rawRapidFetch(url, { signal }),
          signal
        );
        if (useCache && retryData !== null && retryData !== undefined) {
          responseCache.set(url, { ts: Date.now(), data: retryData });
        }
        return retryData;
      }
      throw err;
    }
  })();

  inflightRequests.set(url, requestPromise);

  try {
    return await requestPromise;
  } finally {
    inflightRequests.delete(url);
  }
}
