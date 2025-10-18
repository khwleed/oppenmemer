import { NextRequest, NextResponse } from 'next/server';
import { findSimilarMovies } from '@/lib/perplexity';
import { getMovieDetails, getTVShowDetails, searchMovie, searchTVShow } from '@/lib/tmdb';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const mediaType = searchParams.get('type') || 'movie';

    // Get the current movie details
    let details;
    if (mediaType === 'tv') {
      details = await getTVShowDetails(parseInt(id));
    } else {
      details = await getMovieDetails(parseInt(id));
    }

    if (!details) {
      return NextResponse.json(
        { error: 'Movie not found' },
        { status: 404 }
      );
    }

    const title = details.title || details.name;

    // Use Perplexity to find similar movies
    let similarMoviesText = await findSimilarMovies(title);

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

    console.log('[Similar Movies] Perplexity response for', title, ':', similarMoviesText);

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
          let movieDetails;
          if (isTV) {
            movieDetails = await getTVShowDetails(movieId);
          } else {
            movieDetails = await getMovieDetails(movieId);
          }

          if (movieDetails) {
            similarMoviesDetails.push({
              id: movieId,
              title: movieDetails.title || movieDetails.name,
              posterPath: movieDetails.poster_path,
              releaseDate: movieDetails.release_date || movieDetails.first_air_date,
              overview: movieDetails.overview,
              voteAverage: movieDetails.vote_average,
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
  // Split by newlines first
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);

  const titles: string[] = [];

  for (const line of lines) {
    // Skip empty lines or lines that are just explanations
    if (line.length < 3) continue;

    // Try to extract movie title with year pattern: "Title (Year)"
    // This handles numbered lists like "1. Title (Year)" or "- Title (Year)"
    const titleWithYearMatch = line.match(/^[\d\.\)\-\s]*([A-Z][^—]*?)\s*\(\d{4}\)\s*(?:—|–|-|$)/);

    if (titleWithYearMatch) {
      const title = titleWithYearMatch[1].trim();
      if (title.length > 2 && title.length < 200) {
        titles.push(title);
        continue;
      }
    }

    // If no year pattern matched, try extracting just the title
    // Remove leading numbers, dots, dashes, bullets
    const cleanedLine = line.replace(/^[\d\.\)\-\s]*/, '').trim();

    // Stop if line contains typical explanation markers or is too long
    if (cleanedLine.length > 3 && cleanedLine.length < 200 && !cleanedLine.includes('—') && !cleanedLine.includes('–')) {
      // Only add if it looks like a movie title (contains at least one letter/number)
      if (/[A-Za-z0-9]/.test(cleanedLine) && !cleanedLine.toLowerCase().includes('example')) {
        titles.push(cleanedLine);
      }
    }
  }

  // Return up to 8 unique titles
  return [...new Set(titles)].slice(0, 8);
}
