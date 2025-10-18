'use client';

import { useEffect } from 'react';
import { addSearchedMeme } from '@/lib/localStorage';
import type { MemeAnalysis } from '@/types';

interface MemePageClientProps {
  meme: MemeAnalysis;
}

export default function MemePageClient({ meme }: MemePageClientProps) {
  useEffect(() => {
    // Auto-track this meme in search history
    addSearchedMeme({
      id: meme.id,
      imageUrl: meme.imageUrl,
      movieTitle: meme.analysis.movieTitle,
      tmdbId: meme.tmdbId,
      mediaType: meme.mediaType,
      searchedAt: new Date().toISOString(),
    });
  }, [meme]);

  // This component doesn't render anything, it just handles side effects
  return null;
}
