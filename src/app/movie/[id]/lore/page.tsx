import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Navigation from '@/components/Navigation';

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

async function getMovieLore(id: string, type: string) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/movie/${id}/lore?type=${type}`,
      { cache: 'no-store' }
    );

    if (!response.ok) {
      console.error(`Failed to fetch movie lore: ${response.status}`);
      return null;
    }

    const data = await response.json();
    if (!data || Object.keys(data).length === 0) {
      console.error('Lore API returned empty data');
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching movie lore:', error);
    return null;
  }
}

export default async function LorePage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { id } = await params;
  const { type = 'movie' } = await searchParams;

  const [movie, lore] = await Promise.all([
    getMovieDetails(id, type),
    getMovieLore(id, type)
  ]);

  if (!movie) {
    notFound();
  }

  const title = movie.title || movie.name;
  const releaseDate = movie.release_date || movie.first_air_date;
  const year = releaseDate ? new Date(releaseDate).getFullYear() : '';
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null;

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

        <div className="grid lg:grid-cols-[300px_1fr] gap-8 mb-12">
          {posterUrl && (
            <div className="relative aspect-[2/3] rounded-lg overflow-hidden shadow-lg">
              <Image
                src={posterUrl}
                alt={title}
                fill
                className="object-cover"
              />
            </div>
          )}

          <div className="flex flex-col">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                {title}
              </h1>
              {year && (
                <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">{year}</p>
              )}

              <div className="flex gap-4 mb-8">
                <Link
                  href={`/movie/${id}?type=${type}`}
                  className="px-4 py-2 bg-[#92140C] text-white rounded-lg hover:bg-[#7a1109] transition-colors font-medium"
                >
                  Movie Details
                </Link>
                <Link
                  href={`/movie/${id}/similar?type=${type}`}
                  className="px-4 py-2 bg-[#92140C] text-white rounded-lg hover:bg-[#7a1109] transition-colors font-medium"
                >
                  Similar Movies
                </Link>
              </div>

              {lore?.awards && lore.awards.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    Awards & Recognition
                  </h2>
                  <div className="grid grid-cols-1 gap-3">
                    {lore.awards.slice(0, 6).map((award: any, index: number) => (
                      <div
                        key={index}
                        className="flex items-start gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded text-sm"
                      >
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap flex-shrink-0 ${
                          award.won
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                            : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                        }`}>
                          {award.won ? 'WON' : 'NOM'}
                        </span>
                        <p className="text-gray-700 dark:text-gray-300 truncate">
                          {award.name}
                        </p>
                      </div>
                    ))}
                  </div>
                  {lore.awards.length > 6 && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      +{lore.awards.length - 6} more
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {lore ? (
          <div className="space-y-8">
            {lore.culturalImpact && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Cultural Impact
                </h2>
                <div className="text-gray-700 dark:text-gray-300 prose dark:prose-invert max-w-none">
                  {lore.culturalImpact}
                </div>
              </div>
            )}

{lore.trivia && lore.trivia.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Trivia & Fun Facts
                </h2>
                <ul className="space-y-3">
                  {lore.trivia.map((fact: string, index: number) => (
                    <li
                      key={index}
                      className="flex gap-3 text-gray-700 dark:text-gray-300"
                    >
                      <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(lore.boxOffice?.budget || lore.boxOffice?.revenue || lore.criticalReception) && (
              <div className="grid md:grid-cols-2 gap-6">
                {(lore.boxOffice?.budget || lore.boxOffice?.revenue) && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                      Box Office
                    </h3>
                    <div className="space-y-2">
                      {lore.boxOffice.budget && (
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Budget:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            ${(lore.boxOffice.budget / 1000000).toFixed(1)}M
                          </span>
                        </div>
                      )}
                      {lore.boxOffice.revenue && (
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Revenue:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            ${(lore.boxOffice.revenue / 1000000).toFixed(1)}M
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {(lore.criticalReception?.rottenTomatoesScore || lore.criticalReception?.metacriticScore) && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                      Critical Reception
                    </h3>
                    <div className="space-y-2">
                      {lore.criticalReception.rottenTomatoesScore && (
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Rotten Tomatoes:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {lore.criticalReception.rottenTomatoesScore}%
                          </span>
                        </div>
                      )}
                      {lore.criticalReception.metacriticScore && (
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">Metacritic:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {lore.criticalReception.metacriticScore}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {lore.fullText && !lore.culturalImpact && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  Cultural Context & Lore
                </h2>
                <div className="text-gray-700 dark:text-gray-300 prose dark:prose-invert max-w-none whitespace-pre-wrap">
                  {lore.fullText}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg text-center">
            <svg className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-gray-600 dark:text-gray-400 mb-2">
              Loading cultural lore and context...
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500">
              This may take a moment while we fetch information from our sources.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
