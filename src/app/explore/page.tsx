'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import VerticalFeed from '@/components/VerticalFeed';
import Navigation from '@/components/Navigation';

interface StoredMeme {
  id: string;
  imageUrl: string;
  movieTitle: string;
  tmdbId?: number;
  mediaType?: 'movie' | 'tv';
  uploadedAt: string;
}

export default function ExplorePage() {
  const [memes, setMemes] = useState<StoredMeme[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const limit = 20;

  useEffect(() => {
    loadMemes();
  }, []);

  const loadMemes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/explore?limit=${limit}&offset=${offset}`);
      const data = await response.json();

      // Deduplicate memes by movie title
      setMemes((prev) => {
        const seenTitles = new Set(prev.map(m => m.movieTitle));
        const newMemes = data.memes.filter((meme: StoredMeme) => !seenTitles.has(meme.movieTitle));
        return [...prev, ...newMemes];
      });

      setHasMore(data.hasMore);
      setOffset((prev) => prev + limit);
    } catch (error) {
      console.error('Failed to load memes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    loadMemes();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <Navigation />

      <main className="w-full">
        <div className="py-12 px-4 sm:px-6 lg:px-8 text-center max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Explore Memes
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Browse through our collection of pop culture reference memes
          </p>
        </div>

        {memes.length === 0 && !loading ? (
          <div className="flex items-center justify-center min-h-[calc(100vh-300px)]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-12 shadow-lg text-center max-w-md">
              <svg
                className="w-16 h-16 text-gray-400 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                No Memes Yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Be the first to upload and analyze a pop culture meme!
              </p>
              <Link
                href="/"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Upload Your First Meme
              </Link>
            </div>
          </div>
        ) : (
          <VerticalFeed memes={memes} onLoadMore={handleLoadMore} hasMore={hasMore} loading={loading} />
        )}
      </main>
    </div>
  );
}
