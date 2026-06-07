package com.movieapp.tmdb.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.movieapp.exception.TmdbApiException;
import com.movieapp.tmdb.client.TmdbClient;
import com.movieapp.tmdb.dto.*;
import com.movieapp.tmdb.mapper.TmdbMapper;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class TmdbService {

    private static final Logger log = LoggerFactory.getLogger(TmdbService.class);

    private final TmdbClient tmdbClient;
    private final TmdbMapper tmdbMapper;
    private final ObjectMapper objectMapper;

    public TmdbService(TmdbClient tmdbClient, TmdbMapper tmdbMapper, ObjectMapper objectMapper) {
        this.tmdbClient = tmdbClient;
        this.tmdbMapper = tmdbMapper;
        this.objectMapper = objectMapper;
    }

    // ========== MOVIES ==========

    @Cacheable(value = "trending", key = "'movies:trending:' + #timeWindow")
    public Map<String, Object> getTrendingMovies(String timeWindow) {
        String response = tmdbClient.get("/trending/movie/" + timeWindow);
        return parsePaginatedResponse(response, "movie");
    }

    @Cacheable(value = "popular", key = "'movies:popular'")
    public Map<String, Object> getPopularMovies() {
        String response = tmdbClient.get("/movie/popular");
        return parsePaginatedResponse(response, "movie");
    }

    @Cacheable(value = "topRated", key = "'movies:top-rated'")
    public Map<String, Object> getTopRatedMovies() {
        String response = tmdbClient.get("/movie/top_rated");
        return parsePaginatedResponse(response, "movie");
    }

    @Cacheable(value = "upcoming", key = "'movies:upcoming'")
    public Map<String, Object> getUpcomingMovies() {
        String response = tmdbClient.get("/movie/upcoming");
        return parsePaginatedResponse(response, "movie");
    }

    @Cacheable(value = "nowPlaying", key = "'movies:now-playing'")
    public Map<String, Object> getNowPlayingMovies() {
        String response = tmdbClient.get("/movie/now_playing");
        return parsePaginatedResponse(response, "movie");
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId")
    public Map<String, Object> getMovieDetails(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId);
        return parseMovieResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':videos'")
    public List<Map<String, Object>> getMovieVideos(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/videos");
        return parseVideoResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':images'")
    public Map<String, Object> getMovieImages(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/images",
                Map.of("include_image_language", "en,null"));
        return parseImageResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':credits'")
    public Map<String, Object> getMovieCredits(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/credits");
        return parseCreditsResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':recommendations'")
    public Map<String, Object> getMovieRecommendations(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/recommendations");
        return parsePaginatedResponse(response, "movie");
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':similar'")
    public Map<String, Object> getSimilarMovies(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/similar");
        return parsePaginatedResponse(response, "movie");
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':reviews'")
    public Map<String, Object> getMovieReviews(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/reviews");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':keywords'")
    public Map<String, Object> getMovieKeywords(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/keywords");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':release-dates'")
    public Map<String, Object> getMovieReleaseDates(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/release_dates");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':watch-providers'")
    public Map<String, Object> getMovieWatchProviders(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/watch/providers");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':external-ids'")
    public Map<String, Object> getMovieExternalIds(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/external_ids");
        return parseGenericResponse(response);
    }

    // ========== TV SERIES ==========

    @Cacheable(value = "trending", key = "'tv:trending:' + #timeWindow")
    public Map<String, Object> getTrendingTv(String timeWindow) {
        String response = tmdbClient.get("/trending/tv/" + timeWindow);
        return parsePaginatedResponse(response, "tv");
    }

    @Cacheable(value = "popular", key = "'tv:popular'")
    public Map<String, Object> getPopularTv() {
        String response = tmdbClient.get("/tv/popular");
        return parsePaginatedResponse(response, "tv");
    }

    @Cacheable(value = "topRated", key = "'tv:top-rated'")
    public Map<String, Object> getTopRatedTv() {
        String response = tmdbClient.get("/tv/top_rated");
        return parsePaginatedResponse(response, "tv");
    }

    @Cacheable(value = "popular", key = "'tv:airing-today'")
    public Map<String, Object> getAiringTodayTv() {
        String response = tmdbClient.get("/tv/airing_today");
        return parsePaginatedResponse(response, "tv");
    }

    @Cacheable(value = "popular", key = "'tv:on-the-air'")
    public Map<String, Object> getOnTheAirTv() {
        String response = tmdbClient.get("/tv/on_the_air");
        return parsePaginatedResponse(response, "tv");
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId")
    public Map<String, Object> getTvDetails(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId);
        return parseTvResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':season:' + #seasonNumber")
    public Map<String, Object> getSeasonDetails(Long tvId, Integer seasonNumber) {
        String response = tmdbClient.get("/tv/" + tvId + "/season/" + seasonNumber);
        return parseGenericResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':season:' + #seasonNumber + ':episode:' + #episodeNumber")
    public Map<String, Object> getEpisodeDetails(Long tvId, Integer seasonNumber, Integer episodeNumber) {
        String response = tmdbClient.get("/tv/" + tvId + "/season/" + seasonNumber + "/episode/" + episodeNumber);
        return parseGenericResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':videos'")
    public List<Map<String, Object>> getTvVideos(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/videos");
        return parseVideoResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':images'")
    public Map<String, Object> getTvImages(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/images",
                Map.of("include_image_language", "en,null"));
        return parseImageResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':credits'")
    public Map<String, Object> getTvCredits(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/credits");
        return parseCreditsResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':recommendations'")
    public Map<String, Object> getTvRecommendations(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/recommendations");
        return parsePaginatedResponse(response, "tv");
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':similar'")
    public Map<String, Object> getSimilarTv(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/similar");
        return parsePaginatedResponse(response, "tv");
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':reviews'")
    public Map<String, Object> getTvReviews(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/reviews");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':external-ids'")
    public Map<String, Object> getTvExternalIds(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/external_ids");
        return parseGenericResponse(response);
    }

    // ========== SEARCH ==========

    @Cacheable(value = "searchResults", key = "'search:multi:' + #query + ':' + #page")
    public Map<String, Object> multiSearch(String query, int page) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("query", query);
        params.put("page", String.valueOf(page));
        String response = tmdbClient.get("/search/multi", params);
        return parsePaginatedResponse(response);
    }

    @Cacheable(value = "searchResults", key = "'search:movie:' + #query + ':' + #page")
    public Map<String, Object> searchMovies(String query, int page) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("query", query);
        params.put("page", String.valueOf(page));
        String response = tmdbClient.get("/search/movie", params);
        return parsePaginatedResponse(response, "movie");
    }

    @Cacheable(value = "searchResults", key = "'search:tv:' + #query + ':' + #page")
    public Map<String, Object> searchTv(String query, int page) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("query", query);
        params.put("page", String.valueOf(page));
        String response = tmdbClient.get("/search/tv", params);
        return parsePaginatedResponse(response, "tv");
    }

    @Cacheable(value = "searchResults", key = "'search:person:' + #query + ':' + #page")
    public Map<String, Object> searchPeople(String query, int page) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("query", query);
        params.put("page", String.valueOf(page));
        String response = tmdbClient.get("/search/person", params);
        return parsePaginatedResponse(response);
    }

    @Cacheable(value = "searchResults", key = "'search:company:' + #query")
    public Map<String, Object> searchCompanies(String query) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("query", query);
        String response = tmdbClient.get("/search/company", params);
        return parsePaginatedResponse(response);
    }

    @Cacheable(value = "searchResults", key = "'search:keyword:' + #query")
    public Map<String, Object> searchKeywords(String query) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("query", query);
        String response = tmdbClient.get("/search/keyword", params);
        return parsePaginatedResponse(response);
    }

    @Cacheable(value = "searchResults", key = "'search:collection:' + #query")
    public Map<String, Object> searchCollections(String query) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("query", query);
        String response = tmdbClient.get("/search/collection", params);
        return parsePaginatedResponse(response);
    }

    // ========== DISCOVER ==========

    @Cacheable(value = "discoverResults", key = "'discover:movies:' + #params.hashCode()")
    public Map<String, Object> discoverMovies(Map<String, String> params) {
        String response = tmdbClient.get("/discover/movie", params);
        return parsePaginatedResponse(response, "movie");
    }

    @Cacheable(value = "discoverResults", key = "'discover:tv:' + #params.hashCode()")
    public Map<String, Object> discoverTv(Map<String, String> params) {
        String response = tmdbClient.get("/discover/tv", params);
        return parsePaginatedResponse(response, "tv");
    }

    @SuppressWarnings("unchecked")
    private void setMediaTypeOnResults(Map<String, Object> result, String mediaType) {
        Object resultsObj = result.get("results");
        if (resultsObj instanceof List) {
            for (Object item : (List<Object>) resultsObj) {
                if (item instanceof Map) {
                    ((Map<String, Object>) item).put("mediaType", mediaType);
                }
            }
        }
    }

    // ========== PEOPLE ==========

    @Cacheable(value = "trending", key = "'people:popular'")
    public Map<String, Object> getPopularPeople() {
        String response = tmdbClient.get("/person/popular");
        return parsePersonListResponse(response);
    }

    @Cacheable(value = "personDetails", key = "'people:' + #personId")
    public Map<String, Object> getPersonDetails(Long personId) {
        String response = tmdbClient.get("/person/" + personId);
        return parsePersonResponse(response);
    }

    @Cacheable(value = "personDetails", key = "'people:' + #personId + ':movie-credits'")
    public Map<String, Object> getPersonMovieCredits(Long personId) {
        String response = tmdbClient.get("/person/" + personId + "/movie_credits");
        return parsePersonCreditsResponse(response, "movie");
    }

    @Cacheable(value = "personDetails", key = "'people:' + #personId + ':tv-credits'")
    public Map<String, Object> getPersonTvCredits(Long personId) {
        String response = tmdbClient.get("/person/" + personId + "/tv_credits");
        return parsePersonCreditsResponse(response, "tv");
    }

    @Cacheable(value = "personDetails", key = "'people:' + #personId + ':images'")
    public Map<String, Object> getPersonImages(Long personId) {
        String response = tmdbClient.get("/person/" + personId + "/images");
        return parseImageResponse(response);
    }

    @Cacheable(value = "personDetails", key = "'people:' + #personId + ':external-ids'")
    public Map<String, Object> getPersonExternalIds(Long personId) {
        String response = tmdbClient.get("/person/" + personId + "/external_ids");
        return parseGenericResponse(response);
    }

    // ========== COLLECTIONS ==========

    @Cacheable(value = "movieDetails", key = "'collections:' + #collectionId")
    public Map<String, Object> getCollectionDetails(Long collectionId) {
        String response = tmdbClient.get("/collection/" + collectionId);
        return parseGenericResponse(response);
    }

    // ========== COMPANIES ==========

    @Cacheable(value = "movieDetails", key = "'companies:' + #companyId")
    public Map<String, Object> getCompanyDetails(Long companyId) {
        String response = tmdbClient.get("/company/" + companyId);
        return parseGenericResponse(response);
    }

    private static final List<Long> FEATURED_STUDIO_IDS = Arrays.asList(
        174L,   // Warner Bros. Pictures
        2L,     // Walt Disney Pictures
        33L,    // Universal Pictures
        4L,     // Paramount Pictures
        34L,    // Sony Pictures
        25L,    // 20th Century Studios
        1632L,  // Lionsgate
        236503L, // Metro-Goldwyn-Mayer (MGM)
        41077L, // A24
        10146L  // Focus Features
    );

    public List<Map<String, Object>> getFeaturedStudios() {
        List<Map<String, Object>> studios = new ArrayList<>();
        for (Long id : FEATURED_STUDIO_IDS) {
            try {
                Map<String, Object> company = getCompanyDetails(id);
                if (company != null && !company.isEmpty() && !company.containsKey("error")) {
                    Map<String, Object> studio = new LinkedHashMap<>();
                    studio.put("id", company.get("id"));
                    studio.put("name", company.get("name"));
                    studio.put("logoPath", company.get("logo_path"));
                    studio.put("originCountry", company.get("origin_country"));
                    studios.add(studio);
                }
            } catch (Exception e) {
                log.warn("Failed to fetch featured studio {}: {}", id, e.getMessage());
            }
        }
        return studios;
    }

    // ========== GENRES ==========

    @Cacheable(value = "genres", key = "'genres:movie'")
    public Map<String, Object> getMovieGenres() {
        String response = tmdbClient.get("/genre/movie/list");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "genres", key = "'genres:tv'")
    public Map<String, Object> getTvGenres() {
        String response = tmdbClient.get("/genre/tv/list");
        return parseGenericResponse(response);
    }

    // ========== WATCH PROVIDERS ==========

    @Cacheable(value = "providers", key = "'providers:movie'")
    public Map<String, Object> getMovieWatchProviders() {
        String response = tmdbClient.get("/watch/providers/movie");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "providers", key = "'providers:tv'")
    public Map<String, Object> getTvWatchProviders() {
        String response = tmdbClient.get("/watch/providers/tv");
        return parseGenericResponse(response);
    }

    // ========== TRENDING ALL ==========

    @Cacheable(value = "trending", key = "'all:' + #timeWindow")
    public Map<String, Object> getTrendingAll(String timeWindow) {
        String response = tmdbClient.get("/trending/all/" + timeWindow);
        return parsePaginatedResponse(response);
    }

    @Cacheable(value = "trending", key = "'people:' + #timeWindow")
    public Map<String, Object> getTrendingPeople(String timeWindow) {
        String response = tmdbClient.get("/trending/person/" + timeWindow);
        return parsePaginatedResponse(response);
    }

    // ========== MOVIE LISTS & EXTRA ==========

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':lists'")
    public Map<String, Object> getMovieLists(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/lists");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':alternative-titles'")
    public Map<String, Object> getMovieAlternativeTitles(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/alternative_titles");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:' + #movieId + ':translations'")
    public Map<String, Object> getMovieTranslations(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/translations");
        return parseGenericResponse(response);
    }

    public Map<String, Object> getMovieAccountStates(Long movieId) {
        String response = tmdbClient.get("/movie/" + movieId + "/account_states");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'movies:latest'")
    public Map<String, Object> getLatestMovie() {
        String response = tmdbClient.get("/movie/latest");
        return parseGenericResponse(response);
    }

    // ========== TV EXTRA ==========

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':content-ratings'")
    public Map<String, Object> getTvContentRatings(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/content_ratings");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':alternative-titles'")
    public Map<String, Object> getTvAlternativeTitles(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/alternative_titles");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:' + #tvId + ':translations'")
    public Map<String, Object> getTvTranslations(Long tvId) {
        String response = tmdbClient.get("/tv/" + tvId + "/translations");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "tvDetails", key = "'tv:latest'")
    public Map<String, Object> getLatestTv() {
        String response = tmdbClient.get("/tv/latest");
        return parseGenericResponse(response);
    }

    // ========== PEOPLE EXTRA ==========

    @Cacheable(value = "personDetails", key = "'people:' + #personId + ':combined-credits'")
    public Map<String, Object> getPersonCombinedCredits(Long personId) {
        String response = tmdbClient.get("/person/" + personId + "/combined_credits");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "personDetails", key = "'people:' + #personId + ':tagged-images'")
    public Map<String, Object> getPersonTaggedImages(Long personId) {
        String response = tmdbClient.get("/person/" + personId + "/tagged_images");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "personDetails", key = "'people:latest'")
    public Map<String, Object> getLatestPerson() {
        String response = tmdbClient.get("/person/latest");
        return parseGenericResponse(response);
    }

    // ========== NETWORKS ==========

    @Cacheable(value = "movieDetails", key = "'networks:' + #networkId")
    public Map<String, Object> getNetworkDetails(Long networkId) {
        String response = tmdbClient.get("/network/" + networkId);
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'networks:' + #networkId + ':images'")
    public Map<String, Object> getNetworkImages(Long networkId) {
        String response = tmdbClient.get("/network/" + networkId + "/images");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'networks:' + #networkId + ':alternative-names'")
    public Map<String, Object> getNetworkAlternativeNames(Long networkId) {
        String response = tmdbClient.get("/network/" + networkId + "/alternative_names");
        return parseGenericResponse(response);
    }

    // ========== KEYWORDS ==========

    @Cacheable(value = "movieDetails", key = "'keywords:' + #keywordId")
    public Map<String, Object> getKeywordDetails(Long keywordId) {
        String response = tmdbClient.get("/keyword/" + keywordId);
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'keywords:' + #keywordId + ':movies'")
    public Map<String, Object> getKeywordMovies(Long keywordId) {
        String response = tmdbClient.get("/keyword/" + keywordId + "/movies");
        return parseGenericResponse(response);
    }

    // ========== REVIEW DETAILS ==========

    @Cacheable(value = "movieDetails", key = "'reviews:' + #reviewId")
    public Map<String, Object> getReviewDetails(String reviewId) {
        String response = tmdbClient.get("/review/" + reviewId);
        return parseGenericResponse(response);
    }

    // ========== LISTS ==========

    @Cacheable(value = "movieDetails", key = "'lists:' + #listId")
    public Map<String, Object> getListDetails(Long listId) {
        String response = tmdbClient.get("/list/" + listId);
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'lists:' + #listId + ':item-status'")
    public Map<String, Object> checkListItemStatus(Long listId, Long movieId) {
        String response = tmdbClient.get("/list/" + listId + "/item_status",
                Map.of("movie_id", String.valueOf(movieId)));
        return parseGenericResponse(response);
    }

    // ========== CONFIGURATION ==========

    @Cacheable(value = "movieDetails", key = "'configuration'")
    public Map<String, Object> getConfiguration() {
        String response = tmdbClient.get("/configuration");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'configuration:countries'")
    public Map<String, Object> getConfigurationCountries() {
        String response = tmdbClient.get("/configuration/countries");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'configuration:languages'")
    public Map<String, Object> getConfigurationLanguages() {
        String response = tmdbClient.get("/configuration/languages");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'configuration:jobs'")
    public Map<String, Object> getConfigurationJobs() {
        String response = tmdbClient.get("/configuration/jobs");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'configuration:timezones'")
    public Map<String, Object> getConfigurationTimezones() {
        String response = tmdbClient.get("/configuration/timezones");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'configuration:primary-translations'")
    public Map<String, Object> getConfigurationPrimaryTranslations() {
        String response = tmdbClient.get("/configuration/primary_translations");
        return parseGenericResponse(response);
    }

    // ========== CERTIFICATIONS ==========

    @Cacheable(value = "movieDetails", key = "'certifications:movie'")
    public Map<String, Object> getMovieCertifications() {
        String response = tmdbClient.get("/certification/movie/list");
        return parseGenericResponse(response);
    }

    @Cacheable(value = "movieDetails", key = "'certifications:tv'")
    public Map<String, Object> getTvCertifications() {
        String response = tmdbClient.get("/certification/tv/list");
        return parseGenericResponse(response);
    }

    // ========== GENRE DETAILS ==========

    @Cacheable(value = "genres", key = "'genres:' + #genreId + ':movies'")
    public Map<String, Object> getGenreMovies(Long genreId, int page) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("with_genres", String.valueOf(genreId));
        params.put("page", String.valueOf(page));
        String response = tmdbClient.get("/discover/movie", params);
        return parsePaginatedResponse(response, "movie");
    }

    // ========== HOME SCREEN ==========

    @Cacheable(value = "homeScreen", key = "'home'")
    public Map<String, Object> getHomeScreenData() {
        Map<String, Object> home = new LinkedHashMap<>();
        home.put("trendingMovies", getTrendingMovies("week").get("results"));
        home.put("trendingTv", getTrendingTv("week").get("results"));
        home.put("popularMovies", getPopularMovies().get("results"));
        home.put("popularTv", getPopularTv().get("results"));
        home.put("topRatedMovies", getTopRatedMovies().get("results"));
        home.put("topRatedTv", getTopRatedTv().get("results"));
        home.put("upcomingMovies", getUpcomingMovies().get("results"));
        home.put("nowPlayingMovies", getNowPlayingMovies().get("results"));
        home.put("featuredStudios", getFeaturedStudios());
        return home;
    }

    // ========== HELPERS ==========

    @CircuitBreaker(name = "tmdbCircuitBreaker", fallbackMethod = "fallbackParse")
    @Retry(name = "tmdbRetry")
    private <T> T parseResponse(String json, Class<T> type) {
        try {
            return objectMapper.readValue(json, type);
        } catch (JsonProcessingException e) {
            log.error("Failed to parse TMDb response: {}", e.getMessage());
            throw new TmdbApiException("Failed to parse TMDb response", e);
        }
    }

    private Map<String, Object> parsePaginatedResponse(String json) {
        TmdbPaginatedResponse response = parseResponse(json, TmdbPaginatedResponse.class);
        return tmdbMapper.mapPaginatedResponse(response);
    }

    private Map<String, Object> parsePaginatedResponse(String json, String mediaType) {
        Map<String, Object> result = parsePaginatedResponse(json);
        setMediaTypeOnResults(result, mediaType);
        return result;
    }

    private Map<String, Object> parseMovieResponse(String json) {
        TmdbMovieResponse response = parseResponse(json, TmdbMovieResponse.class);
        return tmdbMapper.mapMovieResponse(response);
    }

    private Map<String, Object> parseTvResponse(String json) {
        TmdbTvResponse response = parseResponse(json, TmdbTvResponse.class);
        return tmdbMapper.mapTvResponse(response);
    }

    private List<Map<String, Object>> parseVideoResponse(String json) {
        TmdbVideoResponse response = parseResponse(json, TmdbVideoResponse.class);
        return tmdbMapper.mapVideoList(response);
    }

    private Map<String, Object> parseImageResponse(String json) {
        TmdbImageResponse response = parseResponse(json, TmdbImageResponse.class);
        return tmdbMapper.mapImages(response);
    }

    private Map<String, Object> parseCreditsResponse(String json) {
        TmdbCreditResponse response = parseResponse(json, TmdbCreditResponse.class);
        return tmdbMapper.mapCredits(response);
    }

    private Map<String, Object> parsePersonResponse(String json) {
        TmdbPersonResponse response = parseResponse(json, TmdbPersonResponse.class);
        return tmdbMapper.mapPersonResponse(response);
    }

    private Map<String, Object> parsePersonListResponse(String json) {
        TmdbPersonListResponse response = parseResponse(json, TmdbPersonListResponse.class);
        return tmdbMapper.mapPersonListResponse(response);
    }

    private Map<String, Object> parsePersonCreditsResponse(String json, String defaultMediaType) {
        TmdbPersonCreditsResponse response = parseResponse(json, TmdbPersonCreditsResponse.class);
        return tmdbMapper.mapPersonCreditsResponse(response, defaultMediaType);
    }

    private Map<String, Object> parseGenericResponse(String json) {
        try {
            return objectMapper.readValue(json, LinkedHashMap.class);
        } catch (JsonProcessingException e) {
            log.error("Failed to parse generic TMDb response: {}", e.getMessage());
            throw new TmdbApiException("Failed to parse TMDb response", e);
        }
    }

    private Map<String, Object> fallbackParse(String json, Throwable t) {
        log.error("Fallback triggered for TMDb call: {}", t.getMessage());
        Map<String, Object> fallback = new LinkedHashMap<>();
        fallback.put("error", "TMDb service temporarily unavailable");
        fallback.put("results", Collections.emptyList());
        return fallback;
    }

    @Scheduled(fixedRate = 300000)
    @CacheEvict(value = {"trending", "homeScreen"}, allEntries = true)
    public void evictTrendingCache() {
        log.debug("Evicting trending cache");
    }

    @Scheduled(fixedRate = 600000)
    @CacheEvict(value = {"popular", "nowPlaying"}, allEntries = true)
    public void evictPopularCache() {
        log.debug("Evicting popular cache");
    }

    @Scheduled(fixedRate = 3600000)
    @CacheEvict(value = {"searchResults", "discoverResults"}, allEntries = true)
    public void evictSearchCache() {
        log.debug("Evicting search cache");
    }
}