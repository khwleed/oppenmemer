import MemeUpload from '@/components/MemeUpload';
import BackgroundGifs from '@/components/BackgroundGifs';
import Navigation from '@/components/Navigation';

export default function Home() {
  return (
    <div className="min-h-screen relative">
      <BackgroundGifs />
      <Navigation variant="home" />

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 z-10">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Decode Your Memes
          </h1>
          <p className="text-xl text-gray-100 max-w-2xl mx-auto">
            Upload a meme and discover the pop culture references behind it.
            Powered by AI to explain the joke, the source, and the cultural context.
          </p>
        </div>

        <MemeUpload />
      </main>
    </div>
  );
}
