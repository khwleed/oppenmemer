import { NextRequest, NextResponse } from 'next/server';
import { getMovieLore } from '@/lib/perplexity';
import { getMovieDetails, getTVShowDetails } from '@/lib/tmdb';
import { getData, cacheLore } from '@/lib/storage';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const mediaType = searchParams.get('type') || 'movie';

    // Check cache first
    const cacheKey = `lore:${mediaType}:${id}`;
    const cached = await getData(cacheKey);

    if (cached) {
      return NextResponse.json(cached);
    }

    // Get movie/TV show details first
    let details;
    if (mediaType === 'tv') {
      details = await getTVShowDetails(parseInt(id));
    } else {
      details = await getMovieDetails(parseInt(id));
    }

    if (!details) {
      return NextResponse.json(
        { error: 'Failed to fetch movie details' },
        { status: 404 }
      );
    }

    const title = details.title || details.name;
    const year = details.release_date
      ? new Date(details.release_date).getFullYear()
      : details.first_air_date
      ? new Date(details.first_air_date).getFullYear()
      : undefined;

    // Get cultural lore using Perplexity
    const loreText = await getMovieLore(title, year);

    if (!loreText || loreText.trim() === '') {
      return NextResponse.json(
        { error: 'No lore data available' },
        { status: 404 }
      );
    }

    // Parse the lore response
    const lore = parseLore(loreText);
    console.log('PARSED LORE:', JSON.stringify(lore));
    console.log('LORE KEYS:', Object.keys(lore));

    // Cache for 7 days
    await cacheLore(cacheKey, lore);

    return NextResponse.json(lore);
  } catch (error) {
    console.error('Error fetching movie lore:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message, error.stack);
    }
    return NextResponse.json(
      { error: 'Failed to fetch movie lore' },
      { status: 500 }
    );
  }
}

function parseLore(loreText: string) {
  // Extract awards section
  const awardsMatch = loreText.match(/AWARDS:\s*(.+?)(?=\n\n|\n[A-Z]+:|$)/is);
  const awardsText = awardsMatch?.[1] || '';

  // Extract cultural impact
  const impactMatch = loreText.match(/CULTURAL IMPACT:\s*(.+?)(?=\n\n|\n[A-Z]+:|$)/is);
  const culturalImpact = impactMatch?.[1]?.trim() || '';

  // Extract trivia
  const triviaMatch = loreText.match(/TRIVIA:\s*(.+?)(?=\n\n|\n[A-Z]+:|$)/is);
  const triviaText = triviaMatch?.[1] || '';
  const trivia = triviaText
    .split(/\n/)
    .filter((line) => line.trim())
    .map((line) => line.replace(/^[\d\-\.\)]\s*/, '').trim())
    .filter((line) => line.length > 0);

  // Extract box office
  const boxOfficeMatch = loreText.match(/BOX OFFICE:\s*(.+?)(?=\n\n|\n[A-Z]+:|$)/is);
  const boxOfficeText = boxOfficeMatch?.[1] || '';

  // Extract critical reception
  const receptionMatch = loreText.match(/CRITICAL RECEPTION:\s*(.+?)(?=\n\n|\n[A-Z]+:|$)/is);
  const receptionText = receptionMatch?.[1] || '';

  return {
    awards: parseAwards(awardsText),
    culturalImpact,
    trivia,
    boxOffice: parseBoxOffice(boxOfficeText),
    criticalReception: parseReception(receptionText),
    fullText: loreText
  };
}

function parseAwards(awardsText: string) {
  // Simple parsing - can be enhanced based on actual response format
  const awards = [];
  const lines = awardsText.split('\n').filter((line) => line.trim());

  for (const line of lines) {
    const wonMatch = line.match(/won|received/i);
    const nominatedMatch = line.match(/nominated/i);

    if (wonMatch || nominatedMatch) {
      awards.push({
        name: line.trim(),
        category: '',
        year: 0,
        won: !!wonMatch
      });
    }
  }

  return awards;
}

function parseBoxOffice(boxOfficeText: string) {
  const budgetMatch = boxOfficeText.match(/budget[:\s]*\$?([\d,\.]+)\s*million/i);
  const revenueMatch = boxOfficeText.match(/revenue|gross[:\s]*\$?([\d,\.]+)\s*million/i);

  return {
    budget: budgetMatch ? parseFloat(budgetMatch[1].replace(/,/g, '')) * 1000000 : undefined,
    revenue: revenueMatch ? parseFloat(revenueMatch[1].replace(/,/g, '')) * 1000000 : undefined
  };
}

function parseReception(receptionText: string) {
  const rtMatch = receptionText.match(/rotten tomatoes[:\s]*([\d]+)%/i);
  const metacriticMatch = receptionText.match(/metacritic[:\s]*([\d]+)/i);

  return {
    rottenTomatoesScore: rtMatch ? parseInt(rtMatch[1]) : undefined,
    metacriticScore: metacriticMatch ? parseInt(metacriticMatch[1]) : undefined
  };
}
