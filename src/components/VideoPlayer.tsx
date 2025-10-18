'use client';

interface VideoPlayerProps {
  videoKey: string;
  title: string;
}

export default function VideoPlayer({ videoKey, title }: VideoPlayerProps) {
  return (
    <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
      <iframe
        src={`https://www.youtube.com/embed/${videoKey}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full h-full"
      />
    </div>
  );
}
