import { notFound } from 'next/navigation';
import Image from 'next/image';
import VideoPlayer from '@/components/VideoPlayer';
import Navigation from '@/components/Navigation';
import MoviePageClient from './MoviePageClient';

async function getMovieDetails(id: string, type: string) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/movie/${id}?type=${type}`,
      { cache: 'no-store' }
    );

    if (!response.ok) return null;

    return response.json();
  } catch (error) {
    return null;
  }
}

export default async function MoviePage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { id } = await params;
  const { type = 'movie' } = await searchParams;
  const movie = await getMovieDetails(id, type);

  if (!movie) {
    notFound();
  }

  const title = movie.title || movie.name;
  const releaseDate = movie.release_date || movie.first_air_date;
  const year = releaseDate ? new Date(releaseDate).getFullYear() : '';
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null;
  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : null;

  // Filter for trailers and clips
  const trailers = movie.videos?.filter(
    (v: any) => v.type === 'Trailer' && v.site === 'YouTube'
  ) || [];
  const clips = movie.videos?.filter(
    (v: any) => v.type === 'Clip' && v.site === 'YouTube'
  ) || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <Navigation />

      {backdropUrl && (
        <div className="relative h-96 w-full">
          <Image
            src={backdropUrl}
            alt={title}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-50 dark:from-gray-900 to-transparent" />
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-32 relative">
        <div className="grid lg:grid-cols-[300px_1fr] gap-8 mb-12">
          {posterUrl && (
            <div className="relative aspect-[2/3] rounded-lg overflow-hidden shadow-2xl">
              <Image
                src={posterUrl}
                alt={title}
                fill
                className="object-cover"
              />
            </div>
          )}

          <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg p-8 shadow-lg">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              {title}
            </h1>
            {year && (
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">{year}</p>
            )}

            {movie.tagline && (
              <p className="text-lg italic text-gray-700 dark:text-gray-300 mb-6">
                &quot;{movie.tagline}&quot;
              </p>
            )}

            {movie.vote_average && (
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900/30 px-4 py-2 rounded-full">
                  <svg
                    className="w-5 h-5 text-yellow-600 dark:text-yellow-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {movie.vote_average.toFixed(1)}
                  </span>
                </div>
                {movie.runtime && (
                  <span className="text-gray-600 dark:text-gray-400">
                    {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                  </span>
                )}
              </div>
            )}

            {movie.genres && movie.genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genres.map((genre: any) => (
                  <span
                    key={genre.id}
                    className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            )}

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Overview
              </h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {movie.overview}
              </p>
            </div>

            <MoviePageClient
              id={id}
              type={type}
              movie={movie}
              trailers={trailers}
              clips={clips}
            />
          </div>
        </div>

        {trailers.length > 0 && (
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              Trailers
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {trailers.slice(0, 2).map((video: any) => (
                <div key={video.key}>
                  <VideoPlayer videoKey={video.key} title={video.name} />
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {video.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {clips.length > 0 && (
          <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              Clips
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clips.slice(0, 6).map((video: any) => (
                <div key={video.key}>
                  <VideoPlayer videoKey={video.key} title={video.name} />
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {video.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
