// Database and API types for the meme culture reference app

export interface MemeAnalysis {
  id: string;
  imageUrl: string;
  uploadedAt: Date;
  analysis: {
    movieTitle: string;
    movieYear?: number;
    tvShow?: string;
    sceneDescription: string;
    referenceExplanation: string;
    jokeExplanation: string;
    culturalContext: string;
  };
  tmdbId?: number;
  mediaType?: 'movie' | 'tv';
}

export interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  releaseDate: string;
  posterPath?: string;
  backdropPath?: string;
  voteAverage: number;
  genres: { id: number; name: string }[];
  runtime?: number;
  tagline?: string;
  videos?: {
    key: string;
    site: string;
    type: string;
    name: string;
  }[];
}

export interface MovieLore {
  awards: Award[];
  culturalImpact: string;
  trivia: string[];
  boxOffice?: {
    budget?: number;
    revenue?: number;
  };
  criticalReception: {
    rottenTomatoesScore?: number;
    metacriticScore?: number;
  };
}

export interface Award {
  name: string;
  category: string;
  year: number;
  won: boolean;
}

export interface StoredMeme {
  id: string;
  imageUrl: string;
  thumbnailUrl?: string;
  movieTitle: string;
  tmdbId?: number;
  mediaType?: 'movie' | 'tv';
  uploadedAt: string;
  tags?: string[];
}

// Account section types
export interface SavedSearchedMeme {
  id: string;
  imageUrl: string;
  movieTitle: string;
  tmdbId?: number;
  mediaType?: 'movie' | 'tv';
  searchedAt: string;
}

export interface FavoriteMovie {
  tmdbId: number;
  title: string;
  posterPath?: string;
  mediaType: 'movie' | 'tv';
  addedAt: string;
}

export interface WatchLaterItem {
  tmdbId: number;
  title: string;
  posterPath?: string;
  mediaType: 'movie' | 'tv';
  addedAt: string;
}
