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
@RequestMapping("/search")
@Tag(name = "Search", description = "Global search across movies, TV, people, companies, keywords, and collections")
public class SearchController {

    private final TmdbService tmdbService;

    public SearchController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/multi")
    @Operation(summary = "Global multi-search", description = "Search across movies, TV shows, and people simultaneously")
    public ResponseEntity<ApiResponse<Map<String, Object>>> multiSearch(
            @Parameter(description = "Search query") @RequestParam String query,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.multiSearch(query, page)));
    }

    @GetMapping("/movie")
    @Operation(summary = "Search movies")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchMovies(
            @Parameter(description = "Search query") @RequestParam String query,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.searchMovies(query, page)));
    }

    @GetMapping("/tv")
    @Operation(summary = "Search TV series")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchTv(
            @Parameter(description = "Search query") @RequestParam String query,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.searchTv(query, page)));
    }

    @GetMapping("/person")
    @Operation(summary = "Search people (actors, directors)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchPeople(
            @Parameter(description = "Search query") @RequestParam String query,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.searchPeople(query, page)));
    }

    @GetMapping("/company")
    @Operation(summary = "Search production companies")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchCompanies(
            @Parameter(description = "Search query") @RequestParam String query) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.searchCompanies(query)));
    }

    @GetMapping("/keyword")
    @Operation(summary = "Search keywords")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchKeywords(
            @Parameter(description = "Search query") @RequestParam String query) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.searchKeywords(query)));
    }

    @GetMapping("/collection")
    @Operation(summary = "Search collections")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchCollections(
            @Parameter(description = "Search query") @RequestParam String query) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.searchCollections(query)));
    }
}