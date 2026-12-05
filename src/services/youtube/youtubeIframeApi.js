let iframeApiPromise = null;

export function loadYoutubeIframeApi() {
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (iframeApiPromise) {
    return iframeApiPromise;
  }

  iframeApiPromise = new Promise((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") prevReady();
      if (window.YT?.Player) {
        resolve(window.YT);
      }
    };

    const existing = document.getElementById("youtube-iframe-api");
    if (!existing) {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        iframeApiPromise = null;
        reject(new Error("Failed to load YouTube IFrame Player API."));
      };
      document.head.appendChild(script);
    }
  });

  return iframeApiPromise;
}

export function mapYoutubePlayerError(code) {
  switch (code) {
    case 2:
      return "Invalid YouTube video ID. Try another track.";
    case 5:
      return "YouTube player encountered an HTML5 playback error.";
    case 100:
      return "This video is unavailable, private, or removed.";
    case 101:
    case 150:
      return "Playback on external sites is disabled by the video owner or region-restricted.";
    default:
      return "This YouTube video cannot be played right now.";
  }
}
