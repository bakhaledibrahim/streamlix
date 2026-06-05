package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.tmdb.service.TmdbService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/certifications")
@Tag(name = "Certifications", description = "Content certifications and ratings")
public class CertificationController {

    private final TmdbService tmdbService;

    public CertificationController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/movie")
    @Operation(summary = "Get movie certifications")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieCertifications() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getMovieCertifications()));
    }

    @GetMapping("/tv")
    @Operation(summary = "Get TV certifications")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTvCertifications() {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getTvCertifications()));
    }
}
