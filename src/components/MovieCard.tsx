'use client';

import Image from 'next/image';
import Link from 'next/link';

interface MovieCardProps {
  id: number;
  title: string;
  posterPath?: string;
  releaseDate?: string;
  overview?: string;
  voteAverage?: number;
  mediaType?: 'movie' | 'tv';
  compact?: boolean;
}

export default function MovieCard({
  id,
  title,
  posterPath,
  releaseDate,
  overview,
  voteAverage,
  mediaType = 'movie',
  compact = false
}: MovieCardProps) {
  const posterUrl = posterPath
    ? `https://image.tmdb.org/t/p/w500${posterPath}`
    : '/placeholder-poster.png';

  const year = releaseDate ? new Date(releaseDate).getFullYear() : '';

  if (compact) {
    return (
      <Link
        href={`/movie/${id}?type=${mediaType}`}
        className="block group"
      >
        <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-800">
          <Image
            src={posterUrl}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
          {title}
        </h3>
        {year && (
          <p className="text-xs text-gray-600 dark:text-gray-400">{year}</p>
        )}
      </Link>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
      <div className="md:flex">
        <div className="md:flex-shrink-0 md:w-64">
          <div className="relative aspect-[2/3] w-full">
            <Image
              src={posterUrl}
              alt={title}
              fill
              className="object-cover"
            />
          </div>
        </div>

        <div className="p-6 flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {title}
              </h2>
              {year && (
                <p className="text-gray-600 dark:text-gray-400 mt-1">{year}</p>
              )}
            </div>

            {voteAverage !== undefined && (
              <div className="flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900/30 px-3 py-1 rounded-full">
                <svg
                  className="w-4 h-4 text-yellow-600 dark:text-yellow-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {voteAverage.toFixed(1)}
                </span>
              </div>
            )}
          </div>

          {overview && (
            <p className="mt-4 text-gray-700 dark:text-gray-300 line-clamp-4">
              {overview}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <Link
              href={`/movie/${id}?type=${mediaType}`}
              className="px-4 py-2 bg-[#92140C] text-white rounded-lg hover:bg-[#7a1109] transition-colors font-medium"
            >
              View Details
            </Link>
            <Link
              href={`/movie/${id}/lore?type=${mediaType}`}
              className="px-4 py-2 bg-[#92140C] text-white rounded-lg hover:bg-[#7a1109] transition-colors font-medium"
            >
              Explore Lore
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
