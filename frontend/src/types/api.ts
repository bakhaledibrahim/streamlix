export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface MediaItem {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate?: string;
  firstAirDate?: string;
  voteAverage: number;
  voteCount: number;
  popularity: number;
  genreIds?: number[];
  originalLanguage?: string;
  mediaType: string;
  adult?: boolean;
}

export interface MovieDetails {
  id: number;
  title: string;
  originalTitle: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  voteCount: number;
  popularity: number;
  status: string;
  tagline: string;
  originalLanguage: string;
  runtime: number;
  budget: number;
  revenue: number;
  homepage: string;
  imdbId: string;
  adult: boolean;
  genres: Genre[];
  productionCompanies: ProductionCompany[];
  productionCountries: ProductionCountry[];
  spokenLanguages: SpokenLanguage[];
}

export interface TvDetails {
  id: number;
  name: string;
  originalName: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  firstAirDate: string;
  lastAirDate: string;
  voteAverage: number;
  voteCount: number;
  popularity: number;
  status: string;
  type: string;
  tagline: string;
  numberOfSeasons: number;
  numberOfEpisodes: number;
  episodeRunTime: number[];
  inProduction: boolean;
  originCountry: string[];
  genres: Genre[];
  networks: Network[];
  seasons: Season[];
  originalLanguage?: string;
  createdBy: Creator[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  name: string;
  logoPath: string | null;
  originCountry: string;
}

export interface ProductionCountry {
  iso31661: string;
  name: string;
}

export interface SpokenLanguage {
  iso6391: string;
  name: string;
  englishName: string;
}

export interface Network {
  id: number;
  name: string;
  logoPath: string | null;
  originCountry: string;
}

export interface Season {
  id: number;
  name: string;
  overview: string;
  airDate: string;
  episodeCount: number;
  posterPath: string | null;
  seasonNumber: number;
  voteAverage: number;
}

export interface Creator {
  id: number;
  name: string;
  profilePath: string | null;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
  order: number;
  knownForDepartment: string;
  popularity: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profilePath: string | null;
  popularity: number;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  publishedAt: string;
}

export interface PersonDetails {
  id: number;
  name: string;
  knownForDepartment: string;
  biography: string;
  birthday: string;
  deathday: string | null;
  placeOfBirth: string;
  popularity: number;
  profilePath: string | null;
  adult: boolean;
  alsoKnownAs: string[];
  imdbId: string;
  homepage: string;
}

export interface AuthResponse {
  id: number;
  username: string;
  email: string;
  roles: string[];
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  avatar: string | null;
  country: string | null;
  language: string;
  theme: string;
  emailVerified: boolean;
  createdAt: string;
  bio?: string | null;
  roles?: string[];
}

export interface Studio {
  id: number;
  name: string;
  logoPath: string | null;
  originCountry: string;
}

export interface HomeData {
  trendingMovies: MediaItem[];
  trendingTv: MediaItem[];
  popularMovies: MediaItem[];
  popularTv: MediaItem[];
  topRatedMovies: MediaItem[];
  topRatedTv: MediaItem[];
  upcomingMovies: MediaItem[];
  nowPlayingMovies: MediaItem[];
  featuredStudios: Studio[];
}

export interface WatchlistItem {
  id: number;
  mediaType: string;
  mediaId: number;
  mediaTitle: string | null;
  mediaPoster: string | null;
  addedAt: string;
}

export interface FavoriteItem {
  id: number;
  mediaType: string;
  mediaId: number;
  mediaTitle: string | null;
  mediaPoster: string | null;
  createdAt: string;
}

export interface HistoryEntry {
  id: number;
  mediaType: string;
  mediaId: number;
  mediaTitle: string | null;
  mediaPoster: string | null;
  seasonNumber: number | null;
  episodeNumber: number | null;
  progressSeconds: number | null;
  durationSeconds: number | null;
  completed: boolean;
  watchedAt: string;
}

export interface Review {
  id: number;
  userId: number;
  username: string;
  mediaType: string;
  mediaId: number;
  content: string;
  rating: number;
  approved: boolean;
  flagged: boolean;
  createdAt: string;
  updatedAt: string;
}
