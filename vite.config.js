import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      includeAssets: [
        "icons/icon-192x192.png",
        "icons/icon-512x512.png",
        "icons/icon-maskable-512x512.png",
        "icons/apple-touch-icon.png",
        "assets/images/misic-galaxy-icon.png",
        "assets/images/music-galaxy-logo.png",
        "assets/fonts/orbitron-font/stylesheet.css",
        "offline.html",
      ],
      manifest: {
        id: "/Music-Galaxy/",
        name: "Music Galaxy",
        short_name: "Music Galaxy",
        description:
          "Stream Bollywood, Bhojpuri, Punjabi, and International music with Music Galaxy.",
        theme_color: "#121212",
        background_color: "#000000",
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        orientation: "any",
        scope: "/Music-Galaxy/",
        start_url: "/Music-Galaxy/",
        categories: ["music", "entertainment"],
        icons: [
          {
            src: "icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icons/icon-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        navigateFallback: "/Music-Galaxy/index.html",
        navigateFallbackDenylist: [/^\/Music-Galaxy\/offline\.html$/],
        globPatterns: ["**/*.{js,css,html,ico,png,jpg,jpeg,svg,woff,woff2}"],
        globIgnores: ["**/assets/audio/**"],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "mg-google-fonts-css",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "mg-google-fonts-webfonts",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern:
              /^https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "mg-fontawesome",
              expiration: {
                maxEntries: 15,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern:
              /^https:\/\/(i\.ytimg\.com|yt3\.ggpht\.com|lh3\.googleusercontent\.com)\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "mg-public-artwork",
              expiration: {
                maxEntries: 120,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  base: "/Music-Galaxy/",
});
