import api from "./api";
import type {
  ApiResponse,
  AuthResponse,
  HomeData,
  MediaItem,
  MovieDetails,
  TvDetails,
  PersonDetails,
  UserProfile,
  WatchlistItem,
  FavoriteItem,
  HistoryEntry,
  Review,
} from "@/types/api";

// Auth
export const authApi = {
  register: (data: {
    username: string; email: string; password: string;
    deviceName?: string; deviceType?: string; os?: string; browser?: string; screenResolution?: string;
  }) => api.post<ApiResponse<AuthResponse>>("/auth/register", data),

  login: (data: {
    usernameOrEmail: string; password: string; rememberMe?: boolean;
    deviceName?: string; deviceType?: string; os?: string; browser?: string; screenResolution?: string;
  }) => api.post<ApiResponse<AuthResponse>>("/auth/login", data),

  refresh: (refreshToken: string) =>
    api.post<ApiResponse<AuthResponse>>("/auth/refresh", { refreshToken }),

  logout: () => api.post("/auth/logout"),

  forgotPassword: (email: string) =>
    api.post("/auth/forgot-password", { email }),

  resetPassword: (token: string, password: string) =>
    api.post("/auth/reset-password", { token, password }),

  verifyEmail: (token: string) =>
    api.post("/auth/verify-email", { token }),

  getDevices: () => api.get<ApiResponse<DeviceInfo[]>>("/auth/devices"),

  removeDevice: (id: number) => api.delete(`/auth/devices/${id}`),

  trustDevice: (id: number, trusted: boolean) =>
    api.post(`/auth/devices/${id}/trust`, null, { params: { trusted } }),
};

// Types
export interface DeviceInfo {
  id: number;
  deviceName: string;
  deviceType: string;
  os: string;
  browser: string;
  ipAddress: string;
  screenResolution: string;
  trusted: boolean;
  lastActive: string;
  createdAt: string;
}

// Users
export const userApi = {
  getProfile: () => api.get<ApiResponse<UserProfile>>("/users/me"),

  updateProfile: (data: Partial<UserProfile>) =>
    api.put<ApiResponse<UserProfile>>("/users/me", data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put("/users/me/password", data),

  getPreferences: () =>
    api.get<ApiResponse<{ id: number | null; preferences: string }>>("/users/me/preferences"),

  updatePreferences: (preferences: string) =>
    api.put<ApiResponse<{ id: number | null; preferences: string }>>("/users/me/preferences", { preferences }),

  deleteAccount: () => api.delete("/users/me"),
};

// Home
export const homeApi = {
  getHome: () => api.get<ApiResponse<HomeData>>("/home"),
};

// Movies
export const moviesApi = {
  getTrending: (timeWindow: "day" | "week" = "week") =>
    api.get<ApiResponse<{ results: MediaItem[] }>>(`/movies/trending/${timeWindow}`),

  getPopular: () =>
    api.get<ApiResponse<{ results: MediaItem[] }>>("/movies/popular"),

  getTopRated: () =>
    api.get<ApiResponse<{ results: MediaItem[] }>>("/movies/top-rated"),

  getUpcoming: () =>
    api.get<ApiResponse<{ results: MediaItem[] }>>("/movies/upcoming"),

  getNowPlaying: () =>
    api.get<ApiResponse<{ results: MediaItem[] }>>("/movies/now-playing"),

  getDetails: (id: number) =>
    api.get<ApiResponse<MovieDetails>>(`/movies/${id}`),

  getVideos: (id: number) =>
    api.get<ApiResponse<{ results: { key: string; type: string }[] }>>(`/movies/${id}/videos`),

  getImages: (id: number) =>
    api.get<ApiResponse<any>>(`/movies/${id}/images`),

  getCredits: (id: number) =>
    api.get<ApiResponse<{ cast: any[]; crew: any }>>(`/movies/${id}/credits`),

  getRecommendations: (id: number) =>
    api.get<ApiResponse<{ results: MediaItem[] }>>(`/movies/${id}/recommendations`),

  getSimilar: (id: number) =>
    api.get<ApiResponse<{ results: MediaItem[] }>>(`/movies/${id}/similar`),

  getReviews: (id: number) =>
    api.get<ApiResponse<{ results: any[] }>>(`/movies/${id}/reviews`),

  getImdbReviews: (id: number) =>
    api.get<ApiResponse<{ results: any[] }>>(`/movies/${id}/imdb-reviews`),

  getKeywords: (id: number) =>
    api.get(`/movies/${id}/keywords`),

  getReleaseDates: (id: number) =>
    api.get(`/movies/${id}/release-dates`),

  getWatchProviders: (id: number) =>
    api.get(`/movies/${id}/watch-providers`),

  getExternalIds: (id: number) =>
    api.get(`/movies/${id}/external-ids`),

  getLists: (id: number) =>
    api.get(`/movies/${id}/lists`),

  getAlternativeTitles: (id: number) =>
    api.get(`/movies/${id}/alternative-titles`),

  getTranslations: (id: number) =>
    api.get(`/movies/${id}/translations`),

  getLatest: () =>
    api.get("/movies/latest"),
};

// TV
export const tvApi = {
  getTrending: (timeWindow: "day" | "week" = "week") =>
    api.get<ApiResponse<{ results: MediaItem[] }>>(`/tv/trending/${timeWindow}`),

  getPopular: () =>
    api.get<ApiResponse<{ results: MediaItem[] }>>("/tv/popular"),

  getTopRated: () =>
    api.get<ApiResponse<{ results: MediaItem[] }>>("/tv/top-rated"),

  getAiringToday: () =>
    api.get<ApiResponse<{ results: MediaItem[] }>>("/tv/airing-today"),

  getOnTheAir: () =>
    api.get<ApiResponse<{ results: MediaItem[] }>>("/tv/on-the-air"),

  getDetails: (id: number) =>
    api.get<ApiResponse<TvDetails>>(`/tv/${id}`),

  getSeason: (tvId: number, season: number) =>
    api.get(`/tv/${tvId}/season/${season}`),

  getEpisode: (tvId: number, season: number, episode: number) =>
    api.get(`/tv/${tvId}/season/${season}/episode/${episode}`),

  getVideos: (id: number) =>
    api.get(`/tv/${id}/videos`),

  getImages: (id: number) =>
    api.get(`/tv/${id}/images`),

  getCredits: (id: number) =>
    api.get<ApiResponse<{ cast: any[]; crew: any }>>(`/tv/${id}/credits`),

  getRecommendations: (id: number) =>
    api.get<ApiResponse<{ results: MediaItem[] }>>(`/tv/${id}/recommendations`),

  getSimilar: (id: number) =>
    api.get<ApiResponse<{ results: MediaItem[] }>>(`/tv/${id}/similar`),

  getReviews: (id: number) =>
    api.get(`/tv/${id}/reviews`),

  getImdbReviews: (id: number) =>
    api.get(`/tv/${id}/imdb-reviews`),

  getExternalIds: (id: number) =>
    api.get(`/tv/${id}/external-ids`),

  getContentRatings: (id: number) =>
    api.get(`/tv/${id}/content-ratings`),

  getAlternativeTitles: (id: number) =>
    api.get(`/tv/${id}/alternative-titles`),

  getTranslations: (id: number) =>
    api.get(`/tv/${id}/translations`),

  getLatest: () =>
    api.get("/tv/latest"),
};

// Search
export const searchApi = {
  multi: (query: string, page = 1) =>
    api.get<ApiResponse<{ results: MediaItem[] }>>(`/search/multi`, {
      params: { query, page },
    }),

  movies: (query: string, page = 1) =>
    api.get(`/search/movie`, { params: { query, page } }),

  tv: (query: string, page = 1) =>
    api.get(`/search/tv`, { params: { query, page } }),

  people: (query: string, page = 1) =>
    api.get(`/search/person`, { params: { query, page } }),

  companies: (query: string) =>
    api.get(`/search/company`, { params: { query } }),

  keywords: (query: string) =>
    api.get(`/search/keyword`, { params: { query } }),

  collections: (query: string) =>
    api.get(`/search/collection`, { params: { query } }),
};

// Discover
export const discoverApi = {
  movies: (params: Record<string, string>) =>
    api.get("/discover/movies", { params }),

  tv: (params: Record<string, string>) =>
    api.get("/discover/tv", { params }),
};

// People
export const peopleApi = {
  getPopular: () =>
    api.get("/people/popular"),

  getDetails: (id: number) =>
    api.get<ApiResponse<PersonDetails>>(`/people/${id}`),

  getMovieCredits: (id: number) =>
    api.get(`/people/${id}/movie-credits`),

  getTvCredits: (id: number) =>
    api.get(`/people/${id}/tv-credits`),

  getImages: (id: number) =>
    api.get(`/people/${id}/images`),

  getExternalIds: (id: number) =>
    api.get(`/people/${id}/external-ids`),

  getCombinedCredits: (id: number) =>
    api.get(`/people/${id}/combined-credits`),

  getTaggedImages: (id: number) =>
    api.get(`/people/${id}/tagged-images`),

  getLatest: () =>
    api.get("/people/latest"),
};

// Genres
export const genresApi = {
  movies: () => api.get("/genres/movies"),
  tv: () => api.get("/genres/tv"),
  genreMovies: (id: number, page = 1) =>
    api.get(`/genres/${id}/movies`, { params: { page } }),
};

// Providers
export const providersApi = {
  movie: () => api.get("/providers/movie"),
  tv: () => api.get("/providers/tv"),
};

// Collections
export const collectionsApi = {
  getDetails: (id: number) => api.get(`/collections/${id}`),
};

// Companies
export const companiesApi = {
  getDetails: (id: number) => api.get(`/companies/${id}`),
};

// Favorites
export const favoritesApi = {
  addMovie: (id: number, title: string, poster?: string) =>
    api.post(`/favorites/movie/${id}`, null, { params: { title, poster } }),

  addTv: (id: number, title: string, poster?: string) =>
    api.post(`/favorites/tv/${id}`, null, { params: { title, poster } }),

  removeMovie: (id: number) =>
    api.delete(`/favorites/movie/${id}`),

  removeTv: (id: number) =>
    api.delete(`/favorites/tv/${id}`),

  getAll: () =>
    api.get<ApiResponse<FavoriteItem[]>>("/favorites"),
};

// Watchlist
export const watchlistApi = {
  addMovie: (id: number, title: string, poster?: string) =>
    api.post(`/watchlist/movie/${id}`, null, { params: { title, poster } }),

  addTv: (id: number, title: string, poster?: string) =>
    api.post(`/watchlist/tv/${id}`, null, { params: { title, poster } }),

  removeMovie: (id: number) =>
    api.delete(`/watchlist/movie/${id}`),

  removeTv: (id: number) =>
    api.delete(`/watchlist/tv/${id}`),

  getAll: () =>
    api.get<ApiResponse<WatchlistItem[]>>("/watchlist"),
};

// History
export const historyApi = {
  add: (data: any) =>
    api.post("/history", data),

  getAll: () =>
    api.get<ApiResponse<HistoryEntry[]>>("/history"),

  clear: () =>
    api.delete("/history"),
};

// Ratings
export const ratingsApi = {
  addOrUpdate: (data: { mediaType: string; mediaId: number; rating: number }) =>
    api.post("/ratings", data),

  getMine: () =>
    api.get("/ratings/me"),
};

// Reviews
export const reviewsApi = {
  create: (data: { mediaType: string; mediaId: number; content: string; rating: number }) =>
    api.post("/reviews", data),

  update: (id: number, data: { content?: string; rating?: number }) =>
    api.put(`/reviews/${id}`, data),

  delete: (id: number) =>
    api.delete(`/reviews/${id}`),

  getMine: () =>
    api.get<ApiResponse<Review[]>>("/reviews"),
};

// Recommendations
export const recommendationsApi = {
  getAll: () =>
    api.get("/recommendations"),
};

// Trending All & People
export const trendingApi = {
  all: (timeWindow: "day" | "week" = "week") =>
    api.get(`/trending/all/${timeWindow}`),
  people: (timeWindow: "day" | "week" = "week") =>
    api.get(`/trending/people/${timeWindow}`),
};

// Networks
export const networksApi = {
  getDetails: (id: number) => api.get(`/networks/${id}`),
  getImages: (id: number) => api.get(`/networks/${id}/images`),
  getAlternativeNames: (id: number) => api.get(`/networks/${id}/alternative-names`),
};

// Keywords
export const keywordsApi = {
  getDetails: (id: number) => api.get(`/keywords/${id}`),
  getMovies: (id: number) => api.get(`/keywords/${id}/movies`),
};

// Configuration
export const configApi = {
  getConfiguration: () => api.get("/configuration"),
  getCountries: () => api.get("/configuration/countries"),
  getLanguages: () => api.get("/configuration/languages"),
  getJobs: () => api.get("/configuration/jobs"),
  getTimezones: () => api.get("/configuration/timezones"),
  getPrimaryTranslations: () => api.get("/configuration/primary-translations"),
};

// Certifications
export const certificationsApi = {
  movie: () => api.get("/certifications/movie"),
  tv: () => api.get("/certifications/tv"),
};
