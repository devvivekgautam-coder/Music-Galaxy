const BASE_URL = import.meta.env.BASE_URL;

export const songs = [
  {
    id: 1,
    title: "Lollipop Lagelu",
    artist: "Pawan Singh",
    cover: `${BASE_URL}assets/images/item-1.jpg`,
    src: `${BASE_URL}assets/audio/song1.mp3`,
  },
  {
    id: 2,
    title: "Raate Diya Butake",
    artist: "Pawan Singh",
    cover: `${BASE_URL}assets/images/item-2.jpg`,
    src: `${BASE_URL}assets/audio/song2.mp3`,
  },
  {
    id: 3,
    title: "Chalkata Jawaniya",
    artist: "Pawan Singh & Priyanka Singh",
    cover: `${BASE_URL}assets/images/item-3.jpg`,
    src: `${BASE_URL}assets/audio/song3.mp3`,
  },
  {
    id: 4,
    title: "Dhara Kamar Rajaji",
    artist: "Neelkamal Singh",
    cover: `${BASE_URL}assets/images/item-4.jpg`,
    src: `${BASE_URL}assets/audio/song4.mp3`,
  },
  {
    id: 5,
    title: "Coca Cola Dukaniya Se",
    artist: "Shilpi Raj & Rishbh Raj",
    cover: `${BASE_URL}assets/images/item-5.jpg`,
    src: `${BASE_URL}assets/audio/song5.mp3`,
  },
  {
    id: 6,
    title: "Kaha Badi Daniya Hamar",
    artist: "Pawan Singh",
    cover: `${BASE_URL}assets/images/item-6.jpg`,
    src: `${BASE_URL}assets/audio/song6.mp3`,
  },
  {
    id: 7,
    title: "Kular Kurti Me",
    artist: "Khesari Lal & Priyanka Singh",
    cover: `${BASE_URL}assets/images/item-7.jpg`,
    src: `${BASE_URL}assets/audio/song7.mp3`,
  },
  {
    id: 8,
    title: "Milte Marad",
    artist: "Khesari Lal & Priyanka Singh",
    cover: `${BASE_URL}assets/images/item-8.jpg`,
    src: `${BASE_URL}assets/audio/song8.mp3`,
  },
  {
    id: 9,
    title: "Palag Banaibe",
    artist: "Khesari Lal & Priyanka Singh",
    cover: `${BASE_URL}assets/images/item-9.jpg`,
    src: `${BASE_URL}assets/audio/song9.mp3`,
  },
  {
    id: 10,
    title: "Ho Jai Payar Balamji",
    artist: "Om Jha & Priyanka Singh",
    cover: `${BASE_URL}assets/images/item-10.jpg`,
    src: `${BASE_URL}assets/audio/song10.mp3`,
  },
  {
    id: 11,
    title: "Raja Ji",
    artist: "Pawan Singh & Shivani Singh",
    cover: `${BASE_URL}assets/images/item-11.jpg`,
    src: `${BASE_URL}assets/audio/song11.mp3`,
  },
  {
    id: 12,
    title: "Lahanga Lakhanauwa",
    artist: "Khesari Lal & Antra Singh",
    cover: `${BASE_URL}assets/images/item-12.jpg`,
    src: `${BASE_URL}assets/audio/song12.mp3`,
  },
  {
    id: 13,
    title: "Bas Kar Pagali",
    artist: "Khesari Lal & Antra Singh",
    cover: `${BASE_URL}assets/images/item-13.jpg`,
    src: `${BASE_URL}assets/audio/song13.mp3`,
  },
  {
    id: 14,
    title: "Nach Re Patarki",
    artist: "Arvind Akela & Shilpi Raj",
    cover: `${BASE_URL}assets/images/item-14.jpg`,
    src: `${BASE_URL}assets/audio/song14.mp3`,
  },
  {
    id: 15,
    title: "Nadi Ke Biche",
    artist: "Shilpi Raj",
    cover: `${BASE_URL}assets/images/item-15.jpg`,
    src: `${BASE_URL}assets/audio/song15.mp3`,
  },
  {
    id: 16,
    title: "Balamji Love You",
    artist: "Honey Bee",
    cover: `${BASE_URL}assets/images/item-16.jpg`,
    src: `${BASE_URL}assets/audio/song16.mp3`,
  },
  {
    id: 17,
    title: "Galiya Ke Dimple",
    artist: "Pawan Singh & Priyanka Singh",
    cover: `${BASE_URL}assets/images/item-17.jpg`,
    src: `${BASE_URL}assets/audio/song17.mp3`,
  },
  {
    id: 18,
    title: "Jabale Jagal Bani",
    artist: "Khesari Lal & Priyanka Singh",
    cover: `${BASE_URL}assets/images/item-18.jpg`,
    src: `${BASE_URL}assets/audio/song18.mp3`,
  },
  {
    id: 19,
    title: "Dilwa Le Gaile",
    artist: "Shilpi Raj",
    cover: `${BASE_URL}assets/images/item-19.jpg`,
    src: `${BASE_URL}assets/audio/song19.mp3`,
  },
  {
    id: 20,
    title: "Heroin",
    artist: "Neelkamal Singh",
    cover: `${BASE_URL}assets/images/item-20.jpg`,
    src: `${BASE_URL}assets/audio/song20.mp3`,
  },
];

export const TRENDING_IDS = [1, 2, 7, 14, 20, 3, 12, 15, 11, 18];

export const ARTIST_FILTERS = [
  { label: "All", query: "all" },
  { label: "Pawan Singh", query: "Pawan Singh" },
  { label: "Khesari Lal", query: "Khesari" },
  { label: "Shilpi Raj", query: "Shilpi" },
  { label: "Neelkamal", query: "Neelkamal" },
  { label: "Priyanka Singh", query: "Priyanka" },
];

export function getUniqueArtistCount() {
  const uniqueArtists = new Set();
  songs.forEach((song) => {
    song.artist.split("&").forEach((part) => uniqueArtists.add(part.trim()));
  });
  return uniqueArtists.size;
}
