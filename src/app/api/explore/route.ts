import { NextRequest, NextResponse } from 'next/server';
import { getExploreList, getData } from '@/lib/storage';
import { MemeAnalysis } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get meme IDs from explore list
    const { items: memeIds, total } = await getExploreList(offset, limit);

    // Fetch full meme data for each ID and deduplicate by movie title
    const memes = [];
    const seenTitles = new Set<string>();

    for (const memeId of memeIds) {
      const memeData = await getData(`meme:${memeId}`);
      if (memeData) {
        const meme: MemeAnalysis = memeData;
        const movieTitle = meme.analysis.movieTitle;

        // Only add if we haven't seen this movie title before
        if (!seenTitles.has(movieTitle)) {
          seenTitles.add(movieTitle);
          memes.push({
            id: meme.id,
            imageUrl: meme.imageUrl,
            movieTitle: movieTitle,
            tmdbId: meme.tmdbId,
            mediaType: meme.mediaType,
            uploadedAt: meme.uploadedAt
          });
        }
      }
    }

    return NextResponse.json({
      memes,
      total,
      hasMore: offset + limit < total
    });
  } catch (error) {
    console.error('Error fetching explore memes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch memes' },
      { status: 500 }
    );
  }
}
