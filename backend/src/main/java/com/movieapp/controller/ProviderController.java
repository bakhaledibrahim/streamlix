package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.tmdb.service.TmdbService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/providers")
@Tag(name = "Watch Providers", description = "Streaming and watch provider information")
public class ProviderController {

    private final TmdbService tmdbService;

    public ProviderController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/movie")
    @Operation(summary = "Get movie watch providers")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieProviders() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieWatchProviders()));
    }

    @GetMapping("/tv")
    @Operation(summary = "Get TV watch providers")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvProviders() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvWatchProviders()));
    }
}