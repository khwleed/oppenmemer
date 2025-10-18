'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Bookmark } from 'lucide-react';
import {
  addFavoriteMovie,
  removeFavoriteMovie,
  addWatchLaterItem,
  removeWatchLaterItem,
  isFavorite,
  isInWatchLater,
} from '@/lib/localStorage';

interface MoviePageClientProps {
  id: string;
  type: string;
  movie: {
    title?: string;
    name?: string;
    poster_path?: string;
  };
  trailers: any[];
  clips: any[];
}

export default function MoviePageClient({
  id,
  type,
  movie,
}: MoviePageClientProps) {
  const [isFav, setIsFav] = useState(false);
  const [isWatchLater, setIsWatchLater] = useState(false);

  const title = movie.title || movie.name || 'Unknown Title';

  useEffect(() => {
    setIsFav(isFavorite(parseInt(id), type as 'movie' | 'tv'));
    setIsWatchLater(isInWatchLater(parseInt(id), type as 'movie' | 'tv'));
  }, [id, type]);

  const handleToggleFavorite = () => {
    if (isFav) {
      removeFavoriteMovie(parseInt(id), type as 'movie' | 'tv');
    } else {
      addFavoriteMovie({
        tmdbId: parseInt(id),
        title,
        posterPath: movie.poster_path || '',
        mediaType: type as 'movie' | 'tv',
        addedAt: new Date().toISOString(),
      });
    }
    setIsFav(!isFav);
  };

  const handleToggleWatchLater = () => {
    if (isWatchLater) {
      removeWatchLaterItem(parseInt(id), type as 'movie' | 'tv');
    } else {
      addWatchLaterItem({
        tmdbId: parseInt(id),
        title,
        posterPath: movie.poster_path || '',
        mediaType: type as 'movie' | 'tv',
        addedAt: new Date().toISOString(),
      });
    }
    setIsWatchLater(!isWatchLater);
  };

  return (
    <div className="flex gap-4 flex-wrap">
      <Link
        href={`/movie/${id}/lore?type=${type}`}
        className="px-6 py-3 bg-[#92140C] text-white rounded-lg hover:bg-[#7a1109] transition-colors font-medium"
      >
        Explore Lore
      </Link>
      <Link
        href={`/movie/${id}/similar?type=${type}`}
        className="px-6 py-3 bg-[#92140C] text-white rounded-lg hover:bg-[#7a1109] transition-colors font-medium"
      >
        Similar Movies
      </Link>
      <button
        onClick={handleToggleFavorite}
        className={`px-6 py-3 rounded-lg transition-colors font-medium flex items-center gap-2 ${
          isFav
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : 'bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-400 dark:hover:bg-gray-600'
        }`}
      >
        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
        {isFav ? 'Favorited' : 'Add to Favorites'}
      </button>
      <button
        onClick={handleToggleWatchLater}
        className={`px-6 py-3 rounded-lg transition-colors font-medium flex items-center gap-2 ${
          isWatchLater
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-400 dark:hover:bg-gray-600'
        }`}
      >
        <Bookmark className={`w-4 h-4 ${isWatchLater ? 'fill-current' : ''}`} />
        {isWatchLater ? 'In Watch Later' : 'Watch Later'}
      </button>
    </div>
  );
}
