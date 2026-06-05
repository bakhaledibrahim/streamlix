package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.tmdb.service.TmdbService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/configuration")
@Tag(name = "Configuration", description = "TMDB API configuration and metadata")
public class ConfigurationController {

    private final TmdbService tmdbService;

    public ConfigurationController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping
    @Operation(summary = "Get API configuration")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getConfiguration() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getConfiguration()));
    }

    @GetMapping("/countries")
    @Operation(summary = "Get countries")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCountries() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getConfigurationCountries()));
    }

    @GetMapping("/languages")
    @Operation(summary = "Get languages")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLanguages() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getConfigurationLanguages()));
    }

    @GetMapping("/jobs")
    @Operation(summary = "Get jobs")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getJobs() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getConfigurationJobs()));
    }

    @GetMapping("/timezones")
    @Operation(summary = "Get timezones")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTimezones() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getConfigurationTimezones()));
    }

    @GetMapping("/primary-translations")
    @Operation(summary = "Get primary translations")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPrimaryTranslations() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getConfigurationPrimaryTranslations()));
    }
}
