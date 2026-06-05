package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.tmdb.service.TmdbService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/trending")
@Tag(name = "Trending", description = "Trending content across all categories")
public class TrendingController {

    private final TmdbService tmdbService;

    public TrendingController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/all/{timeWindow}")
    @Operation(summary = "Get trending all")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTrendingAll(
            @Parameter(description = "Time window: day or week") @PathVariable String timeWindow) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTrendingAll(timeWindow)));
    }

    @GetMapping("/people/{timeWindow}")
    @Operation(summary = "Get trending people")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTrendingPeople(
            @Parameter(description = "Time window: day or week") @PathVariable String timeWindow) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTrendingPeople(timeWindow)));
    }
}
