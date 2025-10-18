'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import MovieCard from '@/components/MovieCard';
import Navigation from '@/components/Navigation';

interface SimilarMovie {
  id: number;
  title: string;
  posterPath?: string;
  releaseDate?: string;
  overview?: string;
  voteAverage?: number;
  mediaType: 'movie' | 'tv';
}

export default function SimilarMoviesPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const type = searchParams.get('type') || 'movie';

  const [movieTitle, setMovieTitle] = useState<string>('');
  const [movies, setMovies] = useState<SimilarMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSimilarMovies() {
      try {
        // First get the current movie details to get its title
        const movieResponse = await fetch(
          `/api/movie/${id}?type=${type}`
        );
        if (!movieResponse.ok) {
          throw new Error('Failed to fetch movie details');
        }
        const movieData = await movieResponse.json();
        setMovieTitle(movieData.title || movieData.name);

        // Then fetch similar movies using the API endpoint
        const similarResponse = await fetch(
          `/api/movie/${id}/similar-movies?type=${type}`
        );
        if (!similarResponse.ok) {
          throw new Error('Failed to fetch similar movies');
        }
        const similarData = await similarResponse.json();
        setMovies(similarData.similarMovies);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchSimilarMovies();
  }, [id, type]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link
            href={`/movie/${id}?type=${type}`}
            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Movie Details
          </Link>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Similar Movies
        </h1>
        {movieTitle && (
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
            Movies similar to <span className="font-semibold">{movieTitle}</span>
          </p>
        )}

        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-6">
            <p className="text-red-700 dark:text-red-300">Error: {error}</p>
          </div>
        )}

        {!loading && !error && movies.length === 0 && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
            <p className="text-yellow-700 dark:text-yellow-300">No similar movies found.</p>
          </div>
        )}

        {!loading && !error && movies.length > 0 && (
          <div className="space-y-8">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                id={movie.id}
                title={movie.title}
                posterPath={movie.posterPath}
                releaseDate={movie.releaseDate}
                overview={movie.overview}
                voteAverage={movie.voteAverage}
                mediaType={movie.mediaType}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
