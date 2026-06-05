package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.tmdb.service.TmdbService;
import io.swagger.v3.oas.annotations.Operation;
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
            @RequestParam Map<String, String> allParams) {
        Map<String, String> params = new LinkedHashMap<>(allParams);
        params.putIfAbsent("sort_by", "popularity.desc");
        params.putIfAbsent("page", "1");
        return ResponseEntity.ok(ApiResponse.success(tmdbService.discoverMovies(params)));
    }

    @GetMapping("/tv")
    @Operation(summary = "Discover TV series", description = "Discover TV series with advanced filters")
    public ResponseEntity<ApiResponse<Map<String, Object>>> discoverTv(
            @RequestParam Map<String, String> allParams) {
        Map<String, String> params = new LinkedHashMap<>(allParams);
        params.putIfAbsent("sort_by", "popularity.desc");
        params.putIfAbsent("page", "1");
        return ResponseEntity.ok(ApiResponse.success(tmdbService.discoverTv(params)));
    }
}
