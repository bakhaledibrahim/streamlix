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
@RequestMapping("/collections")
@Tag(name = "Collections", description = "Movie collection information (franchises, series)")
public class CollectionController {

    private final TmdbService tmdbService;

    public CollectionController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get collection details by ID")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCollectionDetails(
            @Parameter(description = "TMDb collection ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getCollectionDetails(id)));
    }
}