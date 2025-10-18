import { NextRequest, NextResponse } from 'next/server';
import { analyzeMemeImage } from '@/lib/perplexity';
import { searchMovie, searchTVShow } from '@/lib/tmdb';
import { MemeAnalysis } from '@/types';
import { uploadImage, storeData, addToExploreList } from '@/lib/storage';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    // Convert file to base64 for storage and analysis
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = buffer.toString('base64');
    const dataUrl = `data:${file.type};base64,${base64Image}`;

    // Upload image to local storage
    const imageUrl = await uploadImage(file.name, buffer);

    // Analyze the meme using Perplexity (using the data URL for vision API)
    const analysisText = await analyzeMemeImage(dataUrl);

    // Parse the analysis response to extract structured data
    const analysis = parseAnalysis(analysisText);

    // Search for the movie/TV show in TMDB
    let tmdbId: number | undefined;
    let mediaType: 'movie' | 'tv' | undefined;

    console.log('[Analyze] Starting TMDB search:', {
      movieTitle: analysis.movieTitle,
      movieYear: analysis.movieYear,
      tvShow: analysis.tvShow
    });

    if (analysis.movieTitle) {
      const movieResult = await searchMovie(
        analysis.movieTitle,
        analysis.movieYear
      );

      if (movieResult) {
        tmdbId = movieResult.id;
        mediaType = 'movie';
        console.log('[Analyze] Movie found:', { tmdbId, mediaType });
      } else {
        // If movie search fails, always try TV show search as fallback
        console.log('[Analyze] Movie not found, trying TV show search as fallback');
        const tvResult = await searchTVShow(
          analysis.movieTitle,
          analysis.movieYear
        );
        if (tvResult) {
          tmdbId = tvResult.id;
          mediaType = 'tv';
          console.log('[Analyze] TV show found:', { tmdbId, mediaType });
        } else {
          console.log('[Analyze] TV show not found either');
        }
      }
    } else {
      console.log('[Analyze] No movie title to search');
    }

    // Create meme analysis object
    const memeAnalysis: MemeAnalysis = {
      id: crypto.randomUUID(),
      imageUrl,
      uploadedAt: new Date(),
      analysis,
      tmdbId,
      mediaType
    };

    console.log('[Analyze] Final meme analysis object:', {
      id: memeAnalysis.id,
      tmdbId: memeAnalysis.tmdbId,
      mediaType: memeAnalysis.mediaType
    });

    // Store in KV for future retrieval
    await storeData(`meme:${memeAnalysis.id}`, memeAnalysis);

    // Also add to explore list
    await addToExploreList(memeAnalysis.id);

    return NextResponse.json(memeAnalysis);
  } catch (error) {
    console.error('Error analyzing meme:', error);
    return NextResponse.json(
      { error: 'Failed to analyze meme' },
      { status: 500 }
    );
  }
}

function parseAnalysis(analysisText: string) {
  // More flexible parsing that can handle various response formats

  // Try to extract movie/TV show title and year
  const movieMatch = analysisText.match(/(?:MOVIE\/TV SHOW|Movie\/TV Show|Title):\s*(.+?)(?:\((\d{4})\))?(?:\n|$)/i);
  let titleAndYear = movieMatch?.[1]?.trim() || '';
  let year = movieMatch?.[2] ? parseInt(movieMatch[2]) : undefined;

  // If no match, try to extract year from the title string itself
  if (titleAndYear && !year) {
    // Match both single years (2006) and year ranges (2006–2013)
    const yearInTitle = titleAndYear.match(/\((\d{4})(?:[–\-]\d{4})?\)/);
    if (yearInTitle) {
      year = parseInt(yearInTitle[1]);
      // Remove both single years and year ranges from title
      titleAndYear = titleAndYear.replace(/\s*\(\d{4}(?:[–\-]\d{4})?\)\s*/g, '').trim();
    }
  }

  // Extract scene description - try multiple patterns
  let sceneDescription = '';
  const sceneMatch = analysisText.match(/(?:SCENE|Scene|Scene Description):\s*([^\n]+(?:\n(?!\d+\.|[A-Z]+:)[^\n]+)*)/i);
  if (sceneMatch) {
    sceneDescription = sceneMatch[1].trim();
  }

  // Extract reference explanation - try multiple patterns
  let referenceExplanation = '';
  const referenceMatch = analysisText.match(/(?:REFERENCE|Reference|What's Referenced):\s*([^\n]+(?:\n(?!\d+\.|[A-Z]+:)[^\n]+)*)/i);
  if (referenceMatch) {
    referenceExplanation = referenceMatch[1].trim();
  }

  // Extract joke explanation - try multiple patterns
  let jokeExplanation = '';
  const jokeMatch = analysisText.match(/(?:JOKE|Joke|Why.*Funny|Humor):\s*([^\n]+(?:\n(?!\d+\.|[A-Z]+:)[^\n]+)*)/i);
  if (jokeMatch) {
    jokeExplanation = jokeMatch[1].trim();
  }

  // Extract cultural context - try multiple patterns
  let culturalContext = '';
  const contextMatch = analysisText.match(/(?:CONTEXT|Context|Cultural Context):\s*([^\n]+(?:\n(?!\d+\.|[A-Z]+:)[^\n]+)*)/i);
  if (contextMatch) {
    culturalContext = contextMatch[1].trim();
  }

  // Fallback: if we got the analysis but couldn't parse structured fields,
  // try to extract from numbered list format
  if (!sceneDescription && !referenceExplanation && !jokeExplanation && !culturalContext) {
    const lines = analysisText.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Look for numbered items
      if (/^1\.\s+/.test(line) || /^2\.\s+SCENE/i.test(line)) {
        sceneDescription = line.replace(/^\d+\.\s*(?:SCENE:?\s*)?/i, '').trim();
      } else if (/^3\.\s+REFERENCE/i.test(line) || /^2\.\s+REFERENCE/i.test(line)) {
        referenceExplanation = line.replace(/^\d+\.\s*(?:REFERENCE:?\s*)?/i, '').trim();
      } else if (/^4\.\s+JOKE/i.test(line) || /^3\.\s+JOKE/i.test(line)) {
        jokeExplanation = line.replace(/^\d+\.\s*(?:JOKE:?\s*)?/i, '').trim();
      } else if (/^5\.\s+CONTEXT/i.test(line) || /^4\.\s+CONTEXT/i.test(line)) {
        culturalContext = line.replace(/^\d+\.\s*(?:CONTEXT:?\s*)?/i, '').trim();
      }
    }
  }

  // If we still don't have good data, use the full text as cultural context
  if (!sceneDescription && !referenceExplanation && !jokeExplanation && !culturalContext) {
    culturalContext = analysisText;
  }

  console.log('Parsed analysis:', {
    movieTitle: titleAndYear,
    movieYear: year,
    sceneDescription,
    referenceExplanation,
    jokeExplanation,
    culturalContext: culturalContext.substring(0, 100) + '...'
  });

  return {
    movieTitle: titleAndYear,
    movieYear: year,
    tvShow: titleAndYear.toLowerCase().includes('tv') ? titleAndYear : undefined,
    sceneDescription,
    referenceExplanation,
    jokeExplanation,
    culturalContext
  };
}
