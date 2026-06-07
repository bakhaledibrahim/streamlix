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
@RequestMapping("/tv")
@Tag(name = "TV Series", description = "TV series endpoints providing access to TMDb TV data")
public class TvController {

    private final TmdbService tmdbService;
    private final ImdbReviewService imdbReviewService;

    public TvController(TmdbService tmdbService, ImdbReviewService imdbReviewService) {
        this.tmdbService = tmdbService;
        this.imdbReviewService = imdbReviewService;
    }

    @GetMapping("/trending/{timeWindow}")
    @Operation(summary = "Get trending TV series")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTrendingTv(
            @Parameter(description = "Time window: day or week") @PathVariable String timeWindow) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTrendingTv(timeWindow)));
    }

    @GetMapping("/popular")
    @Operation(summary = "Get popular TV series")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPopularTv() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPopularTv()));
    }

    @GetMapping("/top-rated")
    @Operation(summary = "Get top rated TV series")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTopRatedTv() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTopRatedTv()));
    }

    @GetMapping("/airing-today")
    @Operation(summary = "Get TV series airing today")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAiringTodayTv() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getAiringTodayTv()));
    }

    @GetMapping("/on-the-air")
    @Operation(summary = "Get TV series currently on air")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOnTheAirTv() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getOnTheAirTv()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get TV series details by ID")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvDetails(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvDetails(id)));
    }

    @GetMapping("/{id}/season/{seasonNumber}")
    @Operation(summary = "Get TV season details")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSeasonDetails(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id,
            @Parameter(description = "Season number") @PathVariable Integer seasonNumber) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getSeasonDetails(id, seasonNumber)));
    }

    @GetMapping("/{id}/season/{seasonNumber}/episode/{episodeNumber}")
    @Operation(summary = "Get TV episode details")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getEpisodeDetails(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id,
            @Parameter(description = "Season number") @PathVariable Integer seasonNumber,
            @Parameter(description = "Episode number") @PathVariable Integer episodeNumber) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getEpisodeDetails(id, seasonNumber, episodeNumber)));
    }

    @GetMapping("/{id}/videos")
    @Operation(summary = "Get TV series videos")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTvVideos(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvVideos(id)));
    }

    @GetMapping("/{id}/images")
    @Operation(summary = "Get TV series images")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvImages(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvImages(id)));
    }

    @GetMapping("/{id}/credits")
    @Operation(summary = "Get TV series cast and crew")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvCredits(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvCredits(id)));
    }

    @GetMapping("/{id}/recommendations")
    @Operation(summary = "Get TV series recommendations")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvRecommendations(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvRecommendations(id)));
    }

    @GetMapping("/{id}/similar")
    @Operation(summary = "Get similar TV series")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSimilarTv(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getSimilarTv(id)));
    }

    @GetMapping("/{id}/reviews")
    @Operation(summary = "Get TV series reviews from TMDb")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvReviews(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvReviews(id)));
    }

    @GetMapping("/{id}/imdb-reviews")
    @Operation(summary = "Get TV series reviews from IMDb")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvImdbReviews(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(imdbReviewService.getTvReviews(id)));
    }

    @GetMapping("/{id}/external-ids")
    @Operation(summary = "Get TV series external IDs")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvExternalIds(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvExternalIds(id)));
    }

    @GetMapping("/{id}/content-ratings")
    @Operation(summary = "Get TV content ratings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvContentRatings(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvContentRatings(id)));
    }

    @GetMapping("/{id}/alternative-titles")
    @Operation(summary = "Get TV series alternative titles")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvAlternativeTitles(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvAlternativeTitles(id)));
    }

    @GetMapping("/{id}/translations")
    @Operation(summary = "Get TV series translations")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvTranslations(
            @Parameter(description = "TMDb TV ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvTranslations(id)));
    }

    @GetMapping("/latest")
    @Operation(summary = "Get the latest TV series added to TMDb")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLatestTv() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getLatestTv()));
    }
}