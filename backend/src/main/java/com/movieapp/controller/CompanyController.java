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
@RequestMapping("/companies")
@Tag(name = "Companies", description = "Production company information")
public class CompanyController {

    private final TmdbService tmdbService;

    public CompanyController(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get company details by ID")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCompanyDetails(
            @Parameter(description = "TMDb company ID") @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(tmdbService.getCompanyDetails(id)));
    }
}