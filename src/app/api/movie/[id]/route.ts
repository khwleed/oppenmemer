import { NextRequest, NextResponse } from 'next/server';
import { getMovieDetails, getMovieVideos, getTVShowDetails } from '@/lib/tmdb';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const mediaType = searchParams.get('type') || 'movie';

    console.log('[MovieAPI] Fetching details for:', { id, mediaType });

    let details;
    let videos;

    if (mediaType === 'tv') {
      details = await getTVShowDetails(parseInt(id));
      // TV shows also have videos endpoint with same structure
      videos = await getMovieVideos(parseInt(id));
    } else {
      details = await getMovieDetails(parseInt(id));
      videos = await getMovieVideos(parseInt(id));
    }

    console.log('[MovieAPI] Fetched details successfully:', {
      id,
      mediaType,
      hasPosterPath: !!details?.poster_path,
      title: details?.title || details?.name
    });

    return NextResponse.json({
      ...details,
      videos
    });
  } catch (error) {
    console.error('[MovieAPI] Error fetching movie details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch movie details' },
      { status: 500 }
    );
  }
}
