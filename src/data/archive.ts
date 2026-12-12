export type ArchiveCategory = "books" | "films" | "series";

export type ArchiveEntry = {
  id: string;
  title: string;
  creator: string;
  category: ArchiveCategory;
  artworkUrl: string;
  fallbackArtworkUrl?: string;
};

export const archiveEntries: ArchiveEntry[] = [
  // Books — 10 entries
  {
    id: "death-by-sadhguru",
    title: "Death",
    creator: "Sadhguru",
    category: "books",
    artworkUrl: "https://covers.openlibrary.org/b/isbn/9789353053823-L.jpg",
  },
  {
    id: "think-on-these-things",
    title: "Think on These Things",
    creator: "J. Krishnamurti",
    category: "books",
    artworkUrl: "https://covers.openlibrary.org/b/isbn/9780062509956-L.jpg",
  },
  {
    id: "from-sex-to-superconsciousness",
    title: "From Sex to Superconsciousness",
    creator: "Osho",
    category: "books",
    artworkUrl: "https://covers.openlibrary.org/b/isbn/9788172610357-L.jpg",
  },
  {
    id: "blood-republic-of-bengal",
    title: "The Blood Republic of Bengal",
    creator: "Vivek Agnihotri",
    category: "books",
    artworkUrl: "https://covers.openlibrary.org/b/isbn/9789354899803-L.jpg",
  },
  {
    id: "siddhartha",
    title: "Siddhartha",
    creator: "Hermann Hesse",
    category: "books",
    artworkUrl: "https://ia801600.us.archive.org/view_archive.php?archive=/10/items/olcovers645/olcovers645-L.zip&file=6456720-L.jpg",
  },
  {
    id: "cosmos",
    title: "Cosmos",
    creator: "Carl Sagan",
    category: "books",
    artworkUrl: "https://ia802809.us.archive.org/view_archive.php?archive=/18/items/l_covers_0008/l_covers_0008_29.zip&file=0008290911-L.jpg",
  },
  {
    id: "adventures-of-huckleberry-finn",
    title: "The Adventures of Huckleberry Finn",
    creator: "Mark Twain",
    category: "books",
    artworkUrl: "https://ia802809.us.archive.org/view_archive.php?archive=/18/items/l_covers_0008/l_covers_0008_23.zip&file=0008230377-L.jpg",
  },
  {
    id: "chokher-bali",
    title: "Chokher Bali",
    creator: "Rabindranath Tagore",
    category: "books",
    artworkUrl: "https://covers.openlibrary.org/b/isbn/9780143422578-L.jpg",
  },
  {
    id: "nationalism",
    title: "Nationalism",
    creator: "Rabindranath Tagore",
    category: "books",
    artworkUrl: "https://covers.openlibrary.org/b/isbn/9780143422585-L.jpg",
  },
  {
    id: "beware-of-socialism",
    title: "Beware of Socialism",
    creator: "Osho",
    category: "books",
    artworkUrl: "https://covers.openlibrary.org/b/isbn/9788172610364-L.jpg",
  },

  // Films — 5 entries
  {
    id: "avengers-endgame",
    title: "Avengers: Endgame",
    creator: "Anthony & Joe Russo",
    category: "films",
    artworkUrl: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
  },
  {
    id: "rajkahini",
    title: "Rajkahini",
    creator: "Srijit Mukherji",
    category: "films",
    artworkUrl: "https://image.tmdb.org/t/p/w500/8CU9SncEzlnESZQZzL1sE8YO6it.jpg",
  },
  {
    id: "the-social-network",
    title: "The Social Network",
    creator: "David Fincher",
    category: "films",
    artworkUrl: "https://image.tmdb.org/t/p/w500/n0ybibhJtQ5icDqTp8eRytcIHJx.jpg",
  },
  {
    id: "iron-man-3",
    title: "Iron Man 3",
    creator: "Shane Black",
    category: "films",
    artworkUrl: "https://image.tmdb.org/t/p/w500/qhPtAc1TKbMPqNvcdXSOn9Bn7hZ.jpg",
  },
  {
    id: "spider-man-no-way-home",
    title: "Spider-Man: No Way Home",
    creator: "Jon Watts",
    category: "films",
    artworkUrl: "https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",
  },

  // Series — 5 entries
  {
    id: "mr-robot",
    title: "Mr. Robot",
    creator: "Sam Esmail",
    category: "series",
    artworkUrl: "https://image.tmdb.org/t/p/w500/kv1nRqgebSsREnd7vdC2pSGjpLo.jpg",
  },
  {
    id: "visionquest",
    title: "VisionQuest",
    creator: "Various",
    category: "series",
    artworkUrl: "https://image.tmdb.org/t/p/w500/WGyAyBPncfuu8MZhLY9RtfZPM0.jpg",
  },
  {
    id: "panchayat",
    title: "Panchayat",
    creator: "Deepak Kumar Mishra",
    category: "series",
    artworkUrl: "https://image.tmdb.org/t/p/w500/yPSjjb0XpjXBiJwjlWCc40ZSG1P.jpg",
  },
  {
    id: "loki",
    title: "Loki",
    creator: "Michael Waldron",
    category: "series",
    artworkUrl: "https://image.tmdb.org/t/p/w500/kEl2t3OhXc3Zb9FBh1AuYzRTgZp.jpg",
  },
  {
    id: "moon-knight",
    title: "Moon Knight",
    creator: "Jeremy Slater",
    category: "series",
    artworkUrl: "https://image.tmdb.org/t/p/w500/9K3lbMf8TKvL9xGEbzi7TggWCNQ.jpg",
  },
];

export const archiveCategories = [
  { id: "all", label: "All" },
  { id: "books", label: "Books" },
  { id: "films", label: "Films" },
  { id: "series", label: "Series" },
] as const;

export type ArchiveCategoryId = (typeof archiveCategories)[number]["id"];

export function getEntriesByCategory(category: ArchiveCategoryId): ArchiveEntry[] {
  if (category === "all") return archiveEntries;
  return archiveEntries.filter((entry) => entry.category === category);
}