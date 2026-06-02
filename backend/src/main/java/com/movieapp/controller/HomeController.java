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
@RequestMapping("/home")
@Tag(name = "Home", description = "Home screen aggregation endpoint")
public class HomeController {

    private final TmdbService tmdbService;

    public HomeController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping
    @Operation(summary = "Get home screen data",
               description = "Single endpoint that returns all data needed for the home screen. " +
                           "Frontend needs only one call to render the entire home page.")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getHomeScreen() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getHomeScreenData()));
    }
}