package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.ratings.RatingService;
import com.movieapp.security.CurrentUser;
import com.movieapp.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ratings")
@Tag(name = "Ratings", description = "User ratings management")
public class RatingController {

    private final RatingService ratingService;

    public RatingController(RatingService ratingService) {
        this.ratingService = ratingService;
    }

    @PostMapping
    @Operation(summary = "Add or update a rating")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addOrUpdateRating(
            @CurrentUser UserPrincipal user,
            @RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(ApiResponse.success(ratingService.addOrUpdateRating(user.getId(), request)));
    }

    @GetMapping("/me")
    @Operation(summary = "Get user ratings")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMyRatings(
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(ratingService.getUserRatings(user.getId())));
    }
}