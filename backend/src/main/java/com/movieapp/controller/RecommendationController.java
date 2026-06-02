package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.recommendation.RecommendationService;
import com.movieapp.security.CurrentUser;
import com.movieapp.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/recommendations")
@Tag(name = "Recommendations", description = "Personalized content recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping
    @Operation(summary = "Get personalized recommendations")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRecommendations(
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(
                recommendationService.getRecommendations(user.getId())));
    }
}