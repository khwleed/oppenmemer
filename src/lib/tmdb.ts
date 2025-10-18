// TMDB API integration for movie details

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export async function searchMovie(title: string, year?: number) {
  if (!TMDB_API_KEY) {
    throw new Error('TMDB_API_KEY environment variable is required');
  }

  const params = new URLSearchParams({
    query: title,
    ...(year && { year: year.toString() })
  });

  console.log('[TMDB] Searching for movie:', { title, year });
  const url = `${TMDB_BASE_URL}/search/movie?${params}`;
  console.log('[TMDB] Request URL:', url);

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${TMDB_API_KEY}`
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[TMDB] Movie search failed:', {
      status: response.status,
      statusText: response.statusText,
      error: errorText
    });
    return null;
  }

  const data = await response.json();

  console.log('[TMDB] Movie search result:', {
    title,
    resultsCount: data.results?.length || 0,
    firstResult: data.results?.[0] ? {
      id: data.results[0].id,
      title: data.results[0].title,
      release_date: data.results[0].release_date
    } : null
  });

  return data.results?.[0] || null;
}

export async function getMovieDetails(movieId: number) {
  if (!TMDB_API_KEY) {
    throw new Error('TMDB_API_KEY environment variable is required');
  }

  const params = new URLSearchParams({
    append_to_response: 'videos,credits'
  });

  const url = `${TMDB_BASE_URL}/movie/${movieId}?${params}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${TMDB_API_KEY}`
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[TMDB] Get movie details failed:', {
      movieId,
      status: response.status,
      statusText: response.statusText,
      error: errorText
    });
    return null;
  }

  const data = await response.json();
  return data;
}

export async function getMovieVideos(movieId: number) {
  if (!TMDB_API_KEY) {
    throw new Error('TMDB_API_KEY environment variable is required');
  }

  const url = `${TMDB_BASE_URL}/movie/${movieId}/videos`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${TMDB_API_KEY}`
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[TMDB] Get movie videos failed:', {
      movieId,
      status: response.status,
      statusText: response.statusText,
      error: errorText
    });
    return [];
  }

  const data = await response.json();

  // Filter for trailers and clips
  return data.results?.filter((video: any) =>
    video.site === 'YouTube' &&
    (video.type === 'Trailer' || video.type === 'Clip')
  ) || [];
}

export async function searchTVShow(title: string, year?: number) {
  if (!TMDB_API_KEY) {
    throw new Error('TMDB_API_KEY environment variable is required');
  }

  const params = new URLSearchParams({
    query: title,
    ...(year && { first_air_date_year: year.toString() })
  });

  console.log('[TMDB] Searching for TV show:', { title, year });
  const url = `${TMDB_BASE_URL}/search/tv?${params}`;
  console.log('[TMDB] Request URL:', url);

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${TMDB_API_KEY}`
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[TMDB] TV show search failed:', {
      status: response.status,
      statusText: response.statusText,
      error: errorText
    });
    return null;
  }

  const data = await response.json();

  console.log('[TMDB] TV show search result:', {
    title,
    resultsCount: data.results?.length || 0,
    firstResult: data.results?.[0] ? {
      id: data.results[0].id,
      name: data.results[0].name,
      first_air_date: data.results[0].first_air_date
    } : null
  });

  return data.results?.[0] || null;
}

export async function getTVShowDetails(tvId: number) {
  if (!TMDB_API_KEY) {
    throw new Error('TMDB_API_KEY environment variable is required');
  }

  const params = new URLSearchParams({
    append_to_response: 'videos,credits'
  });

  const url = `${TMDB_BASE_URL}/tv/${tvId}?${params}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${TMDB_API_KEY}`
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[TMDB] Get TV show details failed:', {
      tvId,
      status: response.status,
      statusText: response.statusText,
      error: errorText
    });
    return null;
  }

  const data = await response.json();
  return data;
}

export function getImageUrl(path: string, size: 'w500' | 'original' = 'w500') {
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
