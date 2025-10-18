'use client';

import Link from 'next/link';
import { Compass, User } from 'lucide-react';

interface NavigationProps {
  variant?: 'home' | 'default';
}

export default function Navigation({ variant = 'default' }: NavigationProps) {
  const homeStyles = 'bg-black/40 backdrop-blur-md text-white';
  const defaultStyles = 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm text-gray-900 dark:text-white';
  const containerStyles = variant === 'home' ? homeStyles : defaultStyles;

  return (
    <nav className={`border-b border-gray-200 dark:border-gray-800 ${containerStyles} sticky top-0 z-20`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="text-2xl font-bold">
            OppenMemer
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/explore"
              className={`px-4 py-2 text-sm font-medium flex items-center gap-2 transition-colors ${
                variant === 'home'
                  ? 'text-gray-100 hover:text-white'
                  : 'text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Compass className="w-4 h-4" />
              Explore
            </Link>
            <Link
              href="/account"
              className={`px-4 py-2 text-sm font-medium flex items-center gap-2 transition-colors ${
                variant === 'home'
                  ? 'text-gray-100 hover:text-white'
                  : 'text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              Account
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}