package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.tmdb.service.TmdbService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/keywords")
@Tag(name = "Keywords", description = "Keyword details and associated movies")
public class KeywordController {

    private final TmdbService tmdbService;

    public KeywordController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get keyword details")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getKeywordDetails(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getKeywordDetails(id)));
    }

    @GetMapping("/{id}/movies")
    @Operation(summary = "Get movies with this keyword")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getKeywordMovies(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getKeywordMovies(id)));
    }
}
