package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.tmdb.service.ImdbReviewService;
import com.movieapp.tmdb.service.TmdbService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/movies")
@Tag(name = "Movies", description = "Movie endpoints providing access to TMDb movie data")
public class MovieController {

    private final TmdbService tmdbService;
    private final ImdbReviewService imdbReviewService;

    public MovieController(TmdbService tmdbService, ImdbReviewService imdbReviewService) {
        this.tmdbService = tmdbService;
        this.imdbReviewService = imdbReviewService;
    }

    @GetMapping("/trending/{timeWindow}")
    @Operation(summary = "Get trending movies", description = "Returns trending movies for day or week")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTrendingMovies(
            @Parameter(description = "Time window: day or week") @PathVariable String timeWindow) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTrendingMovies(timeWindow)));
    }

    @GetMapping("/popular")
    @Operation(summary = "Get popular movies")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPopularMovies() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPopularMovies()));
    }

    @GetMapping("/top-rated")
    @Operation(summary = "Get top rated movies")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTopRatedMovies() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTopRatedMovies()));
    }

    @GetMapping("/upcoming")
    @Operation(summary = "Get upcoming movies")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getUpcomingMovies() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getUpcomingMovies()));
    }

    @GetMapping("/now-playing")
    @Operation(summary = "Get now playing movies")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getNowPlayingMovies() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getNowPlayingMovies()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get movie details by ID")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieDetails(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieDetails(id)));
    }

    @GetMapping("/{id}/videos")
    @Operation(summary = "Get movie videos (trailers, teasers)")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMovieVideos(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieVideos(id)));
    }

    @GetMapping("/{id}/images")
    @Operation(summary = "Get movie images (posters, backdrops, logos)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieImages(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieImages(id)));
    }

    @GetMapping("/{id}/credits")
    @Operation(summary = "Get movie cast and crew")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieCredits(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieCredits(id)));
    }

    @GetMapping("/{id}/recommendations")
    @Operation(summary = "Get movie recommendations")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieRecommendations(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieRecommendations(id)));
    }

    @GetMapping("/{id}/similar")
    @Operation(summary = "Get similar movies")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSimilarMovies(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getSimilarMovies(id)));
    }

    @GetMapping("/{id}/reviews")
    @Operation(summary = "Get movie reviews from TMDb")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieReviews(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieReviews(id)));
    }

    @GetMapping("/{id}/imdb-reviews")
    @Operation(summary = "Get movie reviews from IMDb")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieImdbReviews(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(imdbReviewService.getMovieReviews(id)));
    }

    @GetMapping("/{id}/keywords")
    @Operation(summary = "Get movie keywords")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieKeywords(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieKeywords(id)));
    }

    @GetMapping("/{id}/release-dates")
    @Operation(summary = "Get movie release dates by country")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieReleaseDates(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieReleaseDates(id)));
    }

    @GetMapping("/{id}/watch-providers")
    @Operation(summary = "Get where to watch movie")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieWatchProviders(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieWatchProviders(id)));
    }

    @GetMapping("/{id}/external-ids")
    @Operation(summary = "Get movie external IDs (IMDb, Facebook, etc.)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieExternalIds(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieExternalIds(id)));
    }

    @GetMapping("/{id}/lists")
    @Operation(summary = "Get lists that include this movie")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieLists(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieLists(id)));
    }

    @GetMapping("/{id}/alternative-titles")
    @Operation(summary = "Get alternative titles for this movie")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieAlternativeTitles(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieAlternativeTitles(id)));
    }

    @GetMapping("/{id}/translations")
    @Operation(summary = "Get translations for this movie")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieTranslations(
            @Parameter(description = "TMDb movie ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieTranslations(id)));
    }

    @GetMapping("/latest")
    @Operation(summary = "Get the latest movie added to TMDb")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLatestMovie() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getLatestMovie()));
    }
}