import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import MovieCard from '@/components/MovieCard';
import Navigation from '@/components/Navigation';
import MemePageClient from './MemePageClient';
import { MemeAnalysis } from '@/types';

async function getMeme(id: string): Promise<MemeAnalysis | null> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/meme/${id}`, {
      cache: 'no-store'
    });

    if (!response.ok) return null;

    return response.json();
  } catch (error) {
    return null;
  }
}

async function getMovieDetails(tmdbId: number, mediaType: 'movie' | 'tv') {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/movie/${tmdbId}?type=${mediaType}`,
      { cache: 'no-store' }
    );

    if (!response.ok) return null;

    return response.json();
  } catch (error) {
    return null;
  }
}

export default async function MemePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const meme = await getMeme(id);

  if (!meme) {
    notFound();
  }

  console.log('[MemePage] Fetched meme:', {
    id: meme.id,
    tmdbId: meme.tmdbId,
    mediaType: meme.mediaType,
    movieTitle: meme.analysis.movieTitle
  });

  const movieDetails = meme.tmdbId && meme.mediaType
    ? await getMovieDetails(meme.tmdbId, meme.mediaType)
    : null;

  console.log('[MemePage] Movie details fetch result:', {
    tmdbId: meme.tmdbId,
    mediaType: meme.mediaType,
    movieDetailsExists: !!movieDetails,
    hasPosterPath: !!movieDetails?.poster_path
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <MemePageClient meme={meme} />
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Your Meme
            </h2>
            <div className="relative w-full aspect-square rounded-lg overflow-hidden">
              <Image
                src={meme.imageUrl}
                alt="Uploaded meme"
                fill
                className="object-contain"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Reference Explained
              </h2>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                    Source
                  </h3>
                  <div className="flex items-center gap-4">
                    {movieDetails?.poster_path && (
                      <div className="flex-shrink-0 rounded-lg overflow-hidden shadow-md">
                        <Image
                          src={`https://image.tmdb.org/t/p/w92${movieDetails.poster_path}`}
                          alt={meme.analysis.movieTitle}
                          width={60}
                          height={90}
                          className="object-cover rounded-lg"
                        />
                      </div>
                    )}
                    <p className="text-lg font-medium text-gray-900 dark:text-white">
                      {meme.analysis.movieTitle}
                    </p>
                  </div>
                </div>

                {meme.analysis.sceneDescription && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                      Scene
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {meme.analysis.sceneDescription}
                    </p>
                  </div>
                )}

                {meme.analysis.referenceExplanation && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                      The Reference
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {meme.analysis.referenceExplanation}
                    </p>
                  </div>
                )}

                {meme.analysis.jokeExplanation && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                      Why It&apos;s Funny
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {meme.analysis.jokeExplanation}
                    </p>
                  </div>
                )}

                {meme.analysis.culturalContext && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                      Cultural Context
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {meme.analysis.culturalContext}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {movieDetails && meme.tmdbId && meme.mediaType && (
          <div className="space-y-6">
            <div className="flex items-center gap-6 mb-6">
              {movieDetails.poster_path && (
                <div className="flex-shrink-0 rounded-lg overflow-hidden shadow-lg">
                  <Image
                    src={`https://image.tmdb.org/t/p/w200${movieDetails.poster_path}`}
                    alt={movieDetails.title || movieDetails.name}
                    width={80}
                    height={120}
                    className="object-cover rounded-lg"
                  />
                </div>
              )}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                About the {meme.mediaType === 'tv' ? 'Show' : 'Movie'}
              </h2>
            </div>
            <MovieCard
              id={meme.tmdbId}
              title={movieDetails.title || movieDetails.name}
              posterPath={movieDetails.poster_path}
              releaseDate={movieDetails.release_date || movieDetails.first_air_date}
              overview={movieDetails.overview}
              voteAverage={movieDetails.vote_average}
              mediaType={meme.mediaType}
            />

            {meme.id && (
              <div className="flex gap-4">
                <Link
                  href={`/meme/${meme.id}/similar`}
                  className="px-6 py-3 bg-[#92140C] text-white rounded-lg hover:bg-[#7a1109] transition-colors font-medium"
                >
                  Find Similar Movies
                </Link>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
