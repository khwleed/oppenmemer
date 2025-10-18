import { NextRequest, NextResponse } from 'next/server';
import { getData } from '@/lib/storage';
import { findSimilarMovies } from '@/lib/perplexity';
import { getMovieDetails, getTVShowDetails, searchMovie, searchTVShow } from '@/lib/tmdb';
import { MemeAnalysis } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get the meme data
    const memeData = await getData(`meme:${id}`);
    if (!memeData) {
      return NextResponse.json(
        { error: 'Meme not found' },
        { status: 404 }
      );
    }

    const meme: MemeAnalysis = memeData;
    const movieTitle = meme.analysis.movieTitle;

    // Use Perplexity to find similar movies
    let similarMoviesText = await findSimilarMovies(movieTitle);

    // Handle both string and array content types from Perplexity
    if (typeof similarMoviesText !== 'string') {
      if (Array.isArray(similarMoviesText)) {
        similarMoviesText = similarMoviesText
          .filter((chunk: any) => chunk.type === 'text')
          .map((chunk: any) => chunk.text)
          .join('');
      } else {
        similarMoviesText = String(similarMoviesText || '');
      }
    }

    console.log('[Similar Movies] Perplexity response for', movieTitle, ':', similarMoviesText);

    // Parse the similar movies response
    const similarTitles = parseSimilarMovies(similarMoviesText);
    console.log('[Similar Movies] Parsed titles:', similarTitles);

    // Search TMDB for details of the first 3 similar movies
    const similarMoviesDetails = [];

    for (let i = 0; i < Math.min(3, similarTitles.length); i++) {
      const title = similarTitles[i];

      try {
        // Try searching as a movie first
        let movieResult = await searchMovie(title);

        // If no movie found, try as TV show
        if (!movieResult) {
          movieResult = await searchTVShow(title);
        }

        if (movieResult) {
          // Determine if it's a movie or TV show based on which search returned results
          const isTV = movieResult.name !== undefined;
          const movieId = movieResult.id;

          // Get full details
          let details;
          if (isTV) {
            details = await getTVShowDetails(movieId);
          } else {
            details = await getMovieDetails(movieId);
          }

          if (details) {
            similarMoviesDetails.push({
              id: movieId,
              title: details.title || details.name,
              posterPath: details.poster_path,
              releaseDate: details.release_date || details.first_air_date,
              overview: details.overview,
              voteAverage: details.vote_average,
              mediaType: isTV ? 'tv' : 'movie'
            });
          }
        }
      } catch (error) {
        console.error(`Error fetching details for "${title}":`, error);
        continue;
      }
    }

    return NextResponse.json({
      similarMovies: similarMoviesDetails
    });
  } catch (error) {
    console.error('Error finding similar movies:', error);
    return NextResponse.json(
      { error: 'Failed to find similar movies' },
      { status: 500 }
    );
  }
}

function parseSimilarMovies(text: string): string[] {
  // Extract movie titles from the response
  // Look for patterns like "Title (Year)" or just "Title"
  const matches = text.match(/[\d\.\-\)]\s*([A-Z][^(\n]+?)(?:\s*\((\d{4})\))?(?:\n|$)/g);

  if (!matches) {
    // Fallback: split by newlines and clean
    return text
      .split('\n')
      .map((line) => line.replace(/^[\d\.\-\)]\s*/, '').trim())
      .filter((line) => line.length > 3 && line.length < 100)
      .slice(0, 8);
  }

  return matches
    .map((match) => {
      const titleMatch = match.match(/[\d\.\-\)]\s*([A-Z][^(\n]+?)(?:\s*\((\d{4})\))?/);
      return titleMatch?.[1]?.trim() || '';
    })
    .filter((title) => title.length > 0)
    .slice(0, 8);
}
