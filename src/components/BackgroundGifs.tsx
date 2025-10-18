'use client';

import { useState, useEffect } from 'react';

const GIFS = [
  '/backgrounds/matrix-bullet-dodge.gif',
  '/backgrounds/pulp-fiction-dance.gif',
  '/backgrounds/shining-heres-johnny.gif',
  '/backgrounds/twows-badumb.gif',
];

const DISPLAY_TIME = 3000; // 3 seconds display time per GIF
const TRANSITION_TIME = 500; // 0.5 second fade transition

export default function BackgroundGifs() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(1);
  const [showNext, setShowNext] = useState(false);

  useEffect(() => {
    const displayTimer = setTimeout(() => {
      setShowNext(true);
    }, DISPLAY_TIME);

    return () => clearTimeout(displayTimer);
  }, [currentIndex]);

  useEffect(() => {
    if (!showNext) return;

    const transitionTimer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % GIFS.length);
      setNextIndex((prev) => (prev + 1) % GIFS.length);
      setShowNext(false);
    }, TRANSITION_TIME);

    return () => clearTimeout(transitionTimer);
  }, [showNext]);

  return (
    <div className="fixed inset-0 overflow-hidden">
      {/* Current GIF layer */}
      <img
        key={`current-${currentIndex}`}
        src={GIFS[currentIndex]}
        alt="Background scene"
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
        style={{
          opacity: showNext ? 0 : 1,
        }}
      />

      {/* Next GIF layer */}
      <img
        key={`next-${nextIndex}`}
        src={GIFS[nextIndex]}
        alt="Background scene transitioning"
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
        style={{
          opacity: showNext ? 1 : 0,
        }}
      />

      {/* Dark overlay for content readability */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
    </div>
  );
}
