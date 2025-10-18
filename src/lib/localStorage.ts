import { SavedSearchedMeme, FavoriteMovie, WatchLaterItem } from '@/types';

const SEARCHED_MEMES_KEY = 'searched_memes';
const FAVORITE_MOVIES_KEY = 'favorite_movies';
const WATCH_LATER_KEY = 'watch_later';

// Searched Memes
export function getSearchedMemes(): SavedSearchedMeme[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(SEARCHED_MEMES_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function addSearchedMeme(meme: SavedSearchedMeme): void {
  if (typeof window === 'undefined') return;
  const memes = getSearchedMemes();
  const exists = memes.some(m => m.id === meme.id);
  if (!exists) {
    memes.unshift(meme);
    localStorage.setItem(SEARCHED_MEMES_KEY, JSON.stringify(memes.slice(0, 50))); // Keep last 50
  }
}

// Favorite Movies
export function getFavoriteMovies(): FavoriteMovie[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(FAVORITE_MOVIES_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function addFavoriteMovie(movie: FavoriteMovie): void {
  if (typeof window === 'undefined') return;
  const movies = getFavoriteMovies();
  const exists = movies.some(m => m.tmdbId === movie.tmdbId && m.mediaType === movie.mediaType);
  if (!exists) {
    movies.unshift(movie);
    localStorage.setItem(FAVORITE_MOVIES_KEY, JSON.stringify(movies));
  }
}

export function removeFavoriteMovie(tmdbId: number, mediaType: 'movie' | 'tv'): void {
  if (typeof window === 'undefined') return;
  const movies = getFavoriteMovies();
  const filtered = movies.filter(m => !(m.tmdbId === tmdbId && m.mediaType === mediaType));
  localStorage.setItem(FAVORITE_MOVIES_KEY, JSON.stringify(filtered));
}

export function isFavorite(tmdbId: number, mediaType: 'movie' | 'tv'): boolean {
  const movies = getFavoriteMovies();
  return movies.some(m => m.tmdbId === tmdbId && m.mediaType === mediaType);
}

// Watch Later
export function getWatchLaterItems(): WatchLaterItem[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(WATCH_LATER_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function addWatchLaterItem(item: WatchLaterItem): void {
  if (typeof window === 'undefined') return;
  const items = getWatchLaterItems();
  const exists = items.some(i => i.tmdbId === item.tmdbId && i.mediaType === item.mediaType);
  if (!exists) {
    items.unshift(item);
    localStorage.setItem(WATCH_LATER_KEY, JSON.stringify(items));
  }
}

export function removeWatchLaterItem(tmdbId: number, mediaType: 'movie' | 'tv'): void {
  if (typeof window === 'undefined') return;
  const items = getWatchLaterItems();
  const filtered = items.filter(i => !(i.tmdbId === tmdbId && i.mediaType === mediaType));
  localStorage.setItem(WATCH_LATER_KEY, JSON.stringify(filtered));
}

export function isInWatchLater(tmdbId: number, mediaType: 'movie' | 'tv'): boolean {
  const items = getWatchLaterItems();
  return items.some(i => i.tmdbId === tmdbId && i.mediaType === mediaType);
}
