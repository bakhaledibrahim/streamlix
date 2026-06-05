package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.tmdb.service.TmdbService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/networks")
@Tag(name = "Networks", description = "TV network details")
public class NetworkController {

    private final TmdbService tmdbService;

    public NetworkController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get network details")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getNetworkDetails(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getNetworkDetails(id)));
    }

    @GetMapping("/{id}/images")
    @Operation(summary = "Get network images")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getNetworkImages(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getNetworkImages(id)));
    }

    @GetMapping("/{id}/alternative-names")
    @Operation(summary = "Get network alternative names")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getNetworkAlternativeNames(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getNetworkAlternativeNames(id)));
    }
}
