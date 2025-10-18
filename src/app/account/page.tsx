'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navigation from '@/components/Navigation';
import { Heart, Bookmark, History, X } from 'lucide-react';
import {
  getSearchedMemes,
  getFavoriteMovies,
  getWatchLaterItems,
  removeFavoriteMovie,
  removeWatchLaterItem,
} from '@/lib/localStorage';
import type { SavedSearchedMeme, FavoriteMovie, WatchLaterItem } from '@/types';

type TabType = 'history' | 'favorites' | 'watchlater';

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState<TabType>('history');
  const [searchedMemes, setSearchedMemes] = useState<SavedSearchedMeme[]>([]);
  const [favoriteMovies, setFavoriteMovies] = useState<FavoriteMovie[]>([]);
  const [watchLaterItems, setWatchLaterItems] = useState<WatchLaterItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setSearchedMemes(getSearchedMemes());
    setFavoriteMovies(getFavoriteMovies());
    setWatchLaterItems(getWatchLaterItems());
    setIsLoaded(true);
  }, []);

  const handleRemoveFavorite = (tmdbId: number, mediaType: 'movie' | 'tv') => {
    removeFavoriteMovie(tmdbId, mediaType);
    setFavoriteMovies(getFavoriteMovies());
  };

  const handleRemoveWatchLater = (tmdbId: number, mediaType: 'movie' | 'tv') => {
    removeWatchLaterItem(tmdbId, mediaType);
    setWatchLaterItems(getWatchLaterItems());
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">Loading...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <Navigation />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link
            href="/"
            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">Your Account</h1>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('history')}
              className={`pb-4 px-2 font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'history'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              Search History
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`pb-4 px-2 font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'favorites'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Heart className="w-4 h-4" />
              Favorites
            </button>
            <button
              onClick={() => setActiveTab('watchlater')}
              className={`pb-4 px-2 font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'watchlater'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              Watch Later
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {/* Search History */}
          {activeTab === 'history' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Past Searched Memes
              </h2>
              {searchedMemes.length === 0 ? (
                <div className="text-center py-12">
                  <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No search history yet. Start analyzing memes to build your history!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {searchedMemes.map((meme) => (
                    <Link
                      key={meme.id}
                      href={`/meme/${meme.id}`}
                      className="group bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all overflow-hidden cursor-pointer"
                    >
                      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-700">
                        <Image
                          src={meme.imageUrl}
                          alt={meme.movieTitle}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="p-4">
                        <p className="font-semibold text-gray-900 dark:text-white truncate">
                          {meme.movieTitle}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {new Date(meme.searchedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Favorites */}
          {activeTab === 'favorites' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                All Time Favorite Movies & TV Shows
              </h2>
              {favoriteMovies.length === 0 ? (
                <div className="text-center py-12">
                  <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No favorites yet. Add movies or TV shows to your favorites!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {favoriteMovies.map((movie) => (
                    <div
                      key={`${movie.tmdbId}-${movie.mediaType}`}
                      className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all overflow-hidden group relative"
                    >
                      <Link
                        href={`/movie/${movie.tmdbId}?type=${movie.mediaType}`}
                        className="block"
                      >
                        <div className="relative aspect-[2/3] overflow-hidden bg-gray-100 dark:bg-gray-700">
                          {movie.posterPath && (
                            <Image
                              src={`https://image.tmdb.org/t/p/w342${movie.posterPath}`}
                              alt={movie.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform"
                            />
                          )}
                        </div>
                        <div className="p-4">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">
                            {movie.title}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(movie.addedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </Link>
                      <button
                        onClick={() => handleRemoveFavorite(movie.tmdbId, movie.mediaType)}
                        className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove from favorites"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Watch Later */}
          {activeTab === 'watchlater' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Watch Later List
              </h2>
              {watchLaterItems.length === 0 ? (
                <div className="text-center py-12">
                  <Bookmark className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    Your watch later list is empty. Add movies or TV shows to watch later!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {watchLaterItems.map((item) => (
                    <div
                      key={`${item.tmdbId}-${item.mediaType}`}
                      className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all overflow-hidden group relative"
                    >
                      <Link
                        href={`/movie/${item.tmdbId}?type=${item.mediaType}`}
                        className="block"
                      >
                        <div className="relative aspect-[2/3] overflow-hidden bg-gray-100 dark:bg-gray-700">
                          {item.posterPath && (
                            <Image
                              src={`https://image.tmdb.org/t/p/w342${item.posterPath}`}
                              alt={item.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform"
                            />
                          )}
                        </div>
                        <div className="p-4">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(item.addedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </Link>
                      <button
                        onClick={() => handleRemoveWatchLater(item.tmdbId, item.mediaType)}
                        className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove from watch later"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
