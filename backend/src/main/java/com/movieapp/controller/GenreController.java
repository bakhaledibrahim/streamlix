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
@RequestMapping("/genres")
@Tag(name = "Genres", description = "Movie and TV series genre lists")
public class GenreController {

    private final TmdbService tmdbService;

    public GenreController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/movies")
    @Operation(summary = "Get movie genres")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieGenres() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieGenres()));
    }

    @GetMapping("/tv")
    @Operation(summary = "Get TV series genres")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvGenres() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvGenres()));
    }
}