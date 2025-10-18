'use client';

import Image from 'next/image';
import Link from 'next/link';

interface MemeCardProps {
  id: string;
  imageUrl: string;
  movieTitle: string;
  uploadedAt?: string;
}

export default function MemeCard({ id, imageUrl, movieTitle, uploadedAt }: MemeCardProps) {
  return (
    <Link href={`/meme/${id}`} className="block group">
      <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-800">
        <Image
          src={imageUrl}
          alt={`Meme referencing ${movieTitle}`}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <p className="text-white font-medium text-sm line-clamp-2">
              {movieTitle}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
