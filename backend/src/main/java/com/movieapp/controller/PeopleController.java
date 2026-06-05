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
@RequestMapping("/people")
@Tag(name = "People", description = "Actor, director, and crew member information")
public class PeopleController {

    private final TmdbService tmdbService;

    public PeopleController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/popular")
    @Operation(summary = "Get popular people")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPopularPeople() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPopularPeople()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get person details by ID")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPersonDetails(
            @Parameter(description = "TMDb person ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPersonDetails(id)));
    }

    @GetMapping("/{id}/movie-credits")
    @Operation(summary = "Get movie credits for a person")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPersonMovieCredits(
            @Parameter(description = "TMDb person ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPersonMovieCredits(id)));
    }

    @GetMapping("/{id}/tv-credits")
    @Operation(summary = "Get TV credits for a person")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPersonTvCredits(
            @Parameter(description = "TMDb person ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPersonTvCredits(id)));
    }

    @GetMapping("/{id}/images")
    @Operation(summary = "Get person profile images")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPersonImages(
            @Parameter(description = "TMDb person ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPersonImages(id)));
    }

    @GetMapping("/{id}/external-ids")
    @Operation(summary = "Get person external IDs")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPersonExternalIds(
            @Parameter(description = "TMDb person ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPersonExternalIds(id)));
    }

    @GetMapping("/{id}/combined-credits")
    @Operation(summary = "Get combined movie and TV credits for a person")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPersonCombinedCredits(
            @Parameter(description = "TMDb person ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPersonCombinedCredits(id)));
    }

    @GetMapping("/{id}/tagged-images")
    @Operation(summary = "Get tagged images for a person")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPersonTaggedImages(
            @Parameter(description = "TMDb person ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getPersonTaggedImages(id)));
    }

    @GetMapping("/latest")
    @Operation(summary = "Get the latest person added to TMDb")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLatestPerson() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getLatestPerson()));
    }
}