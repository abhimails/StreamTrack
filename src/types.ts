export type OttPlatform = 
  | 'Netflix' 
  | 'Prime Video' 
  | 'Disney+ Hotstar' 
  | 'JioCinema' 
  | 'Zee5' 
  | 'SonyLIV';

export type Genre = 
  | 'Action' 
  | 'Thriller' 
  | 'Romance' 
  | 'Comedy' 
  | 'Drama' 
  | 'Crime' 
  | 'Horror' 
  | 'Sci-Fi' 
  | 'Family' 
  | 'Mystery' 
  | 'Historical';

export type Language = 
  | 'Hindi' 
  | 'Malayalam' 
  | 'Tamil' 
  | 'Telugu' 
  | 'Kannada' 
  | 'Bengali' 
  | 'Punjabi' 
  | 'Marathi';

export type WatchStatus = 'want_to_watch' | 'currently_watching' | 'watched';

export interface Movie {
  id: string;
  title: string;
  originalTitle?: string;
  posterUrl: string;
  backdropUrl?: string;
  ottPlatforms: OttPlatform[];
  genres: Genre[];
  language: Language;
  director: string;
  cast: string[];
  releaseYear: number;
  isNewRelease?: boolean;
  releaseDate?: string;
  imdbRating: number;
  durationMinutes: number;
  synopsis: string;
  trendingRank?: number;
}

export interface UserWatchRecord {
  movieId: string;
  status: WatchStatus;
  rating?: number; // 1 to 5
  review?: string;
  watchedDate?: string;
  updatedAt: string;
}

export interface AiRecommendation {
  movieId?: string;
  title: string;
  ottPlatform: OttPlatform;
  language: Language;
  genre: Genre;
  matchScore: number;
  reasoning: string;
  whyYouWillLoveIt: string;
}

export interface AiSearchResponse {
  filterApplied: string;
  summary: string;
  matchedMovieIds: string[];
  customAiSuggestions?: {
    title: string;
    platform: string;
    language: string;
    reason: string;
  }[];
}
