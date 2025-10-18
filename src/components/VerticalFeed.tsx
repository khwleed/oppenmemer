'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface Meme {
  id: string;
  imageUrl: string;
  movieTitle: string;
  uploadedAt: string;
}

interface VerticalFeedProps {
  memes: Meme[];
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
}

export default function VerticalFeed({ memes, onLoadMore, hasMore, loading }: VerticalFeedProps) {
  // Check if we need to load more memes when scrolling
  useEffect(() => {
    const handleScroll = () => {
      if (!onLoadMore || !hasMore || loading) return;

      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const isNearBottom = documentHeight - (scrollTop + windowHeight) < 1000;

      if (isNearBottom) {
        onLoadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [onLoadMore, hasMore, loading]);

  if (memes.length === 0) {
    return null;
  }

  return (
    <div className="w-full flex flex-col items-center py-8">
      {memes.map((meme, index) => (
        <div
          key={meme.id}
          className="w-full max-w-2xl px-4 mb-12 flex flex-col items-center"
        >
          {/* Image container - centered and responsive */}
          <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg mb-4">
            <div className="relative w-full" style={{ aspectRatio: 'auto' }}>
              <Link href={`/meme/${meme.id}`} className="block relative w-full h-full">
                <Image
                  src={meme.imageUrl}
                  alt={`Meme referencing ${meme.movieTitle}`}
                  width={800}
                  height={600}
                  className="w-full h-auto object-contain"
                  priority={index < 3}
                />
              </Link>
            </div>
          </div>

          {/* Info section below image */}
          <div className="w-full">
            <Link href={`/meme/${meme.id}`} className="hover:text-blue-600 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {meme.movieTitle}
              </h3>
            </Link>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {new Date(meme.uploadedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
      ))}

      {/* Loading indicator */}
      {loading && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* End of feed message */}
      {!hasMore && memes.length > 0 && (
        <div className="w-full max-w-2xl px-4 py-8 text-center">
          <p className="text-gray-600 dark:text-gray-400">
            You've reached the end of the feed!
          </p>
        </div>
      )}
    </div>
  );
}
