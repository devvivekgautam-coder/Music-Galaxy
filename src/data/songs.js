const BASE_URL = import.meta.env.BASE_URL;

export const songs = [
  {
    id: 1,
    title: "Lollipop Lagelu",
    artist: "Pawan Singh",
    artists: ["Pawan Singh"],
    album: "Pawan Singh Essentials",
    genre: "Bhojpuri",
    mood: "Party",
    year: 2024,
    accent: "#1DB954",
    cover: `${BASE_URL}assets/images/item-1.jpg`,
    src: `${BASE_URL}assets/audio/song1.mp3`,
  },
  {
    id: 2,
    title: "Raate Diya Butake",
    artist: "Pawan Singh",
    artists: ["Pawan Singh"],
    album: "Pawan Singh Essentials",
    genre: "Bhojpuri",
    mood: "Romantic",
    year: 2024,
    accent: "#E11D48",
    cover: `${BASE_URL}assets/images/item-2.jpg`,
    src: `${BASE_URL}assets/audio/song2.mp3`,
  },
  {
    id: 3,
    title: "Chalkata Jawaniya",
    artist: "Pawan Singh & Priyanka Singh",
    artists: ["Pawan Singh", "Priyanka Singh"],
    album: "Bhojpuri Duet Anthems",
    genre: "Bhojpuri",
    mood: "Romantic",
    year: 2024,
    accent: "#F59E0B",
    cover: `${BASE_URL}assets/images/item-3.jpg`,
    src: `${BASE_URL}assets/audio/song3.mp3`,
  },
  {
    id: 4,
    title: "Dhara Kamar Rajaji",
    artist: "Neelkamal Singh",
    artists: ["Neelkamal Singh"],
    album: "Neelkamal Midnight",
    genre: "Bhojpuri",
    mood: "Party",
    year: 2025,
    accent: "#8B5CF6",
    cover: `${BASE_URL}assets/images/item-4.jpg`,
    src: `${BASE_URL}assets/audio/song4.mp3`,
  },
  {
    id: 5,
    title: "Coca Cola Dukaniya Se",
    artist: "Shilpi Raj & Rishbh Raj",
    artists: ["Shilpi Raj", "Rishbh Raj"],
    album: "Shilpi Raj Melodies",
    genre: "Pop",
    mood: "Party",
    year: 2025,
    accent: "#EC4899",
    cover: `${BASE_URL}assets/images/item-5.jpg`,
    src: `${BASE_URL}assets/audio/song5.mp3`,
  },
  {
    id: 6,
    title: "Kaha Badi Daniya Hamar",
    artist: "Pawan Singh",
    artists: ["Pawan Singh"],
    album: "Pawan Singh Essentials",
    genre: "Bhojpuri",
    mood: "Sad",
    year: 2023,
    accent: "#3B82F6",
    cover: `${BASE_URL}assets/images/item-6.jpg`,
    src: `${BASE_URL}assets/audio/song6.mp3`,
  },
  {
    id: 7,
    title: "Kular Kurti Me",
    artist: "Khesari Lal & Priyanka Singh",
    artists: ["Khesari Lal", "Priyanka Singh"],
    album: "Khesari Club Hits",
    genre: "Bhojpuri",
    mood: "Party",
    year: 2025,
    accent: "#10B981",
    cover: `${BASE_URL}assets/images/item-7.jpg`,
    src: `${BASE_URL}assets/audio/song7.mp3`,
  },
  {
    id: 8,
    title: "Milte Marad",
    artist: "Khesari Lal & Priyanka Singh",
    artists: ["Khesari Lal", "Priyanka Singh"],
    album: "Khesari Club Hits",
    genre: "Bhojpuri",
    mood: "Workout",
    year: 2024,
    accent: "#F97316",
    cover: `${BASE_URL}assets/images/item-8.jpg`,
    src: `${BASE_URL}assets/audio/song8.mp3`,
  },
  {
    id: 9,
    title: "Palag Banaibe",
    artist: "Khesari Lal & Priyanka Singh",
    artists: ["Khesari Lal", "Priyanka Singh"],
    album: "Khesari Club Hits",
    genre: "Bhojpuri",
    mood: "Romantic",
    year: 2024,
    accent: "#A855F7",
    cover: `${BASE_URL}assets/images/item-9.jpg`,
    src: `${BASE_URL}assets/audio/song9.mp3`,
  },
  {
    id: 10,
    title: "Ho Jai Payar Balamji",
    artist: "Om Jha & Priyanka Singh",
    artists: ["Om Jha", "Priyanka Singh"],
    album: "Bhojpuri Duet Anthems",
    genre: "Romantic",
    mood: "Romantic",
    year: 2023,
    accent: "#06B6D4",
    cover: `${BASE_URL}assets/images/item-10.jpg`,
    src: `${BASE_URL}assets/audio/song10.mp3`,
  },
  {
    id: 11,
    title: "Raja Ji",
    artist: "Pawan Singh & Shivani Singh",
    artists: ["Pawan Singh", "Shivani Singh"],
    album: "Bhojpuri Duet Anthems",
    genre: "Bhojpuri",
    mood: "Party",
    year: 2025,
    accent: "#EF4444",
    cover: `${BASE_URL}assets/images/item-11.jpg`,
    src: `${BASE_URL}assets/audio/song11.mp3`,
  },
  {
    id: 12,
    title: "Lahanga Lakhanauwa",
    artist: "Khesari Lal & Antra Singh",
    artists: ["Khesari Lal", "Antra Singh"],
    album: "Desi Dance Floor",
    genre: "Bhojpuri",
    mood: "Party",
    year: 2024,
    accent: "#14B8A6",
    cover: `${BASE_URL}assets/images/item-12.jpg`,
    src: `${BASE_URL}assets/audio/song12.mp3`,
  },
  {
    id: 13,
    title: "Bas Kar Pagali",
    artist: "Khesari Lal & Antra Singh",
    artists: ["Khesari Lal", "Antra Singh"],
    album: "Desi Dance Floor",
    genre: "Bhojpuri",
    mood: "Workout",
    year: 2024,
    accent: "#6366F1",
    cover: `${BASE_URL}assets/images/item-13.jpg`,
    src: `${BASE_URL}assets/audio/song13.mp3`,
  },
  {
    id: 14,
    title: "Nach Re Patarki",
    artist: "Arvind Akela & Shilpi Raj",
    artists: ["Arvind Akela", "Shilpi Raj"],
    album: "Desi Dance Floor",
    genre: "Bhojpuri",
    mood: "Party",
    year: 2025,
    accent: "#22C55E",
    cover: `${BASE_URL}assets/images/item-14.jpg`,
    src: `${BASE_URL}assets/audio/song14.mp3`,
  },
  {
    id: 15,
    title: "Nadi Ke Biche",
    artist: "Shilpi Raj",
    artists: ["Shilpi Raj"],
    album: "Shilpi Raj Melodies",
    genre: "Bhojpuri",
    mood: "Romantic",
    year: 2024,
    accent: "#0EA5E9",
    cover: `${BASE_URL}assets/images/item-15.jpg`,
    src: `${BASE_URL}assets/audio/song15.mp3`,
  },
  {
    id: 16,
    title: "Balamji Love You",
    artist: "Honey Bee",
    artists: ["Honey Bee"],
    album: "Pop & Desi Vibes",
    genre: "Pop",
    mood: "Romantic",
    year: 2025,
    accent: "#D946EF",
    cover: `${BASE_URL}assets/images/item-16.jpg`,
    src: `${BASE_URL}assets/audio/song16.mp3`,
  },
  {
    id: 17,
    title: "Galiya Ke Dimple",
    artist: "Pawan Singh & Priyanka Singh",
    artists: ["Pawan Singh", "Priyanka Singh"],
    album: "Pawan Singh Essentials",
    genre: "Bhojpuri",
    mood: "Romantic",
    year: 2023,
    accent: "#F43F5E",
    cover: `${BASE_URL}assets/images/item-17.jpg`,
    src: `${BASE_URL}assets/audio/song17.mp3`,
  },
  {
    id: 18,
    title: "Jabale Jagal Bani",
    artist: "Khesari Lal & Priyanka Singh",
    artists: ["Khesari Lal", "Priyanka Singh"],
    album: "Khesari Club Hits",
    genre: "Bhojpuri",
    mood: "Romantic",
    year: 2024,
    accent: "#84CC16",
    cover: `${BASE_URL}assets/images/item-18.jpg`,
    src: `${BASE_URL}assets/audio/song18.mp3`,
  },
  {
    id: 19,
    title: "Dilwa Le Gaile",
    artist: "Shilpi Raj",
    artists: ["Shilpi Raj"],
    album: "Shilpi Raj Melodies",
    genre: "Romantic",
    mood: "Sad",
    year: 2024,
    accent: "#38BDF8",
    cover: `${BASE_URL}assets/images/item-19.jpg`,
    src: `${BASE_URL}assets/audio/song19.mp3`,
  },
  {
    id: 20,
    title: "Heroin",
    artist: "Neelkamal Singh",
    artists: ["Neelkamal Singh"],
    album: "Neelkamal Midnight",
    genre: "Pop",
    mood: "Party",
    year: 2025,
    accent: "#FB7185",
    cover: `${BASE_URL}assets/images/item-20.jpg`,
    src: `${BASE_URL}assets/audio/song20.mp3`,
  },
];

export const TRENDING_IDS = [1, 2, 7, 14, 20, 3, 12, 15, 11, 18];

export const NEW_RELEASE_IDS = [4, 5, 7, 11, 14, 16, 20];

export const RECOMMENDED_IDS = [3, 6, 9, 10, 13, 15, 17, 19];

export const ARTIST_FILTERS = [
  { label: "All", query: "all" },
  { label: "Pawan Singh", query: "Pawan Singh" },
  { label: "Khesari Lal", query: "Khesari" },
  { label: "Shilpi Raj", query: "Shilpi" },
  { label: "Neelkamal", query: "Neelkamal" },
  { label: "Priyanka Singh", query: "Priyanka" },
];

export const BROWSE_CATEGORIES = [
  { id: "pop", label: "Pop", color: "#148A08", cover: `${BASE_URL}assets/images/item-16.jpg` },
  { id: "rock", label: "Rock", color: "#E91429", cover: `${BASE_URL}assets/images/item-6.jpg` },
  { id: "hip-hop", label: "Hip-Hop", color: "#BC5900", cover: `${BASE_URL}assets/images/item-4.jpg` },
  { id: "bollywood", label: "Bollywood", color: "#E13300", cover: `${BASE_URL}assets/images/item-10.jpg` },
  { id: "bhojpuri", label: "Bhojpuri", color: "#1DB954", cover: `${BASE_URL}assets/images/item-1.jpg` },
  { id: "punjabi", label: "Punjabi", color: "#8D67AB", cover: `${BASE_URL}assets/images/item-20.jpg` },
  { id: "romantic", label: "Romantic", color: "#E8115B", cover: `${BASE_URL}assets/images/item-2.jpg` },
  { id: "sad", label: "Sad", color: "#1E3264", cover: `${BASE_URL}assets/images/item-19.jpg` },
  { id: "classical", label: "Classical", color: "#7D4B32", cover: `${BASE_URL}assets/images/item-15.jpg` },
  { id: "electronic", label: "Electronic", color: "#0D73EC", cover: `${BASE_URL}assets/images/item-5.jpg` },
  { id: "workout", label: "Workout", color: "#777777", cover: `${BASE_URL}assets/images/item-8.jpg` },
  { id: "party", label: "Party", color: "#AF2896", cover: `${BASE_URL}assets/images/item-14.jpg` },
];

export const CURATED_PLAYLISTS = [
  {
    id: "made-for-you-mix",
    title: "Daily Galaxy Mix 1",
    subtitle: "Pawan Singh, Khesari Lal, Shilpi Raj and more",
    description: "Personalized desi & Bhojpuri favorites crafted from your Music Galaxy catalog.",
    creator: "Music Galaxy",
    accent: "#1DB954",
    cover: `${BASE_URL}assets/images/item-1.jpg`,
    songIds: [1, 3, 7, 14, 15, 20],
  },
  {
    id: "trending-now",
    title: "Trending in Cosmos",
    subtitle: "Top played hits across the galaxy right now",
    description: "The hottest tracks turning up every speaker.",
    creator: "Music Galaxy Charts",
    accent: "#E11D48",
    cover: `${BASE_URL}assets/images/item-14.jpg`,
    songIds: TRENDING_IDS,
  },
  {
    id: "party-boost",
    title: "Desi Party Boost",
    subtitle: "High-energy dance floor bangers",
    description: "Non-stop beats for late-night drives and celebrations.",
    creator: "Music Galaxy",
    accent: "#AF2896",
    cover: `${BASE_URL}assets/images/item-12.jpg`,
    songIds: [1, 4, 5, 7, 11, 12, 14, 20],
  },
  {
    id: "romantic-nights",
    title: "Romantic Starlight",
    subtitle: "Soft melodies & soulful duets",
    description: "Warm acoustic and duet vibes for quiet evenings.",
    creator: "Music Galaxy",
    accent: "#E8115B",
    cover: `${BASE_URL}assets/images/item-2.jpg`,
    songIds: [2, 3, 9, 10, 15, 16, 17, 18, 19],
  },
  {
    id: "workout-pulse",
    title: "Power & Workout",
    subtitle: "Push harder with relentless rhythm",
    description: "Up-tempo desi anthems built to keep your pace high.",
    creator: "Music Galaxy",
    accent: "#F97316",
    cover: `${BASE_URL}assets/images/item-8.jpg`,
    songIds: [1, 4, 7, 8, 12, 13, 14],
  },
  {
    id: "late-night-feels",
    title: "Midnight Melancholy",
    subtitle: "Emotional tracks for quiet hours",
    description: "Heartfelt tracks when the city goes to sleep.",
    creator: "Music Galaxy",
    accent: "#1E3264",
    cover: `${BASE_URL}assets/images/item-6.jpg`,
    songIds: [6, 10, 15, 19],
  },
];

export const MOOD_PLAYLISTS = CURATED_PLAYLISTS.filter((p) =>
  ["party-boost", "romantic-nights", "workout-pulse", "late-night-feels"].includes(p.id)
);

export const MADE_FOR_YOU_PLAYLISTS = CURATED_PLAYLISTS.filter((p) =>
  ["made-for-you-mix", "trending-now", "party-boost", "romantic-nights"].includes(p.id)
);

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getAllAlbums() {
  const map = new Map();
  songs.forEach((song) => {
    const key = song.album;
    if (!map.has(key)) {
      map.set(key, {
        id: slugify(key),
        title: key,
        artist: song.artists[0],
        cover: song.cover,
        year: song.year,
        accent: song.accent,
        songs: [],
      });
    }
    map.get(key).songs.push(song);
  });
  return Array.from(map.values());
}

export function getAllArtists() {
  const map = new Map();
  songs.forEach((song) => {
    song.artists.forEach((artistName) => {
      if (!map.has(artistName)) {
        map.set(artistName, {
          id: slugify(artistName),
          name: artistName,
          cover: song.cover,
          accent: song.accent,
          songs: [],
        });
      }
      map.get(artistName).songs.push(song);
    });
  });
  return Array.from(map.values()).sort((a, b) => b.songs.length - a.songs.length);
}

export function getUniqueArtistCount() {
  return getAllArtists().length;
}
