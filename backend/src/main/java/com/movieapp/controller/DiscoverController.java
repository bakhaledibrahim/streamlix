package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.tmdb.service.TmdbService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/discover")
@Tag(name = "Discover", description = "Advanced content discovery with filtering and sorting")
public class DiscoverController {

    private final TmdbService tmdbService;

    public DiscoverController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/movies")
    @Operation(summary = "Discover movies", description = "Discover movies with advanced filters")
    public ResponseEntity<ApiResponse<Map<String, Object>>> discoverMovies(
            @Parameter(description = "Genre IDs (comma separated)")
            @RequestParam(required = false) String withGenres,
            @Parameter(description = "Year") @RequestParam(required = false) String year,
            @Parameter(description = "Release date (gte)") @RequestParam(required = false) String releaseDateGte,
            @Parameter(description = "Release date (lte)") @RequestParam(required = false) String releaseDateLte,
            @Parameter(description = "Language (ISO 639-1)") @RequestParam(required = false) String withOriginalLanguage,
            @Parameter(description = "Sort by") @RequestParam(required = false, defaultValue = "popularity.desc") String sortBy,
            @Parameter(description = "Minimum vote average") @RequestParam(required = false) Double voteAverageGte,
            @Parameter(description = "Minimum vote count") @RequestParam(required = false) Integer voteCountGte,
            @Parameter(description = "Maximum runtime") @RequestParam(required = false) Integer withRuntimeLte,
            @Parameter(description = "Watch provider ID") @RequestParam(required = false) String withWatchProviders,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "1") int page) {

        Map<String, String> params = buildDiscoverParams(page, withGenres, year, releaseDateGte,
                releaseDateLte, withOriginalLanguage, sortBy, voteAverageGte, voteCountGte,
                withRuntimeLte, withWatchProviders);

        return ResponseEntity.ok(ApiResponse.success(tmdbService.discoverMovies(params)));
    }

    @GetMapping("/tv")
    @Operation(summary = "Discover TV series", description = "Discover TV series with advanced filters")
    public ResponseEntity<ApiResponse<Map<String, Object>>> discoverTv(
            @Parameter(description = "Genre IDs (comma separated)")
            @RequestParam(required = false) String withGenres,
            @Parameter(description = "First air date year") @RequestParam(required = false) String firstAirDateYear,
            @Parameter(description = "Sort by") @RequestParam(required = false, defaultValue = "popularity.desc") String sortBy,
            @Parameter(description = "Minimum vote average") @RequestParam(required = false) Double voteAverageGte,
            @Parameter(description = "Minimum vote count") @RequestParam(required = false) Integer voteCountGte,
            @Parameter(description = "Network ID") @RequestParam(required = false) String withNetworks,
            @Parameter(description = "Watch provider ID") @RequestParam(required = false) String withWatchProviders,
            @Parameter(description = "Language (ISO 639-1)") @RequestParam(required = false) String withOriginalLanguage,
            @Parameter(description = "Status") @RequestParam(required = false) String withStatus,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "1") int page) {

        Map<String, String> params = new LinkedHashMap<>();
        params.put("page", String.valueOf(page));
        params.put("sort_by", sortBy);
        if (withGenres != null) params.put("with_genres", withGenres);
        if (firstAirDateYear != null) params.put("first_air_date_year", firstAirDateYear);
        if (voteAverageGte != null) params.put("vote_average.gte", String.valueOf(voteAverageGte));
        if (voteCountGte != null) params.put("vote_count.gte", String.valueOf(voteCountGte));
        if (withNetworks != null) params.put("with_networks", withNetworks);
        if (withWatchProviders != null) params.put("with_watch_providers", withWatchProviders);
        if (withOriginalLanguage != null) params.put("with_original_language", withOriginalLanguage);
        if (withStatus != null) params.put("with_status", withStatus);

        return ResponseEntity.ok(ApiResponse.success(tmdbService.discoverTv(params)));
    }

    private Map<String, String> buildDiscoverParams(int page, String withGenres, String year,
                                                     String releaseDateGte, String releaseDateLte,
                                                     String withOriginalLanguage, String sortBy,
                                                     Double voteAverageGte, Integer voteCountGte,
                                                     Integer withRuntimeLte, String withWatchProviders) {
        Map<String, String> params = new LinkedHashMap<>();
        params.put("page", String.valueOf(page));
        params.put("sort_by", sortBy != null ? sortBy : "popularity.desc");
        if (withGenres != null) params.put("with_genres", withGenres);
        if (year != null) params.put("year", year);
        if (releaseDateGte != null) params.put("release_date.gte", releaseDateGte);
        if (releaseDateLte != null) params.put("release_date.lte", releaseDateLte);
        if (withOriginalLanguage != null) params.put("with_original_language", withOriginalLanguage);
        if (voteAverageGte != null) params.put("vote_average.gte", String.valueOf(voteAverageGte));
        if (voteCountGte != null) params.put("vote_count.gte", String.valueOf(voteCountGte));
        if (withRuntimeLte != null) params.put("with_runtime.lte", String.valueOf(withRuntimeLte));
        if (withWatchProviders != null) params.put("with_watch_providers", withWatchProviders);
        return params;
    }
}