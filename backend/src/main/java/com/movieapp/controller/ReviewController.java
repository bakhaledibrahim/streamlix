package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.reviews.ReviewService;
import com.movieapp.security.CurrentUser;
import com.movieapp.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/reviews")
@Tag(name = "Reviews", description = "User reviews management with moderation support")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @Operation(summary = "Create a review")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createReview(
            @CurrentUser UserPrincipal user,
            @RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.createReview(user.getId(), request)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a review")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateReview(
            @CurrentUser UserPrincipal user,
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.updateReview(id, user.getId(), request)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a review")
    public ResponseEntity<ApiResponse<Void>> deleteReview(
            @CurrentUser UserPrincipal user,
            @PathVariable Long id) {
        reviewService.deleteReview(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success("Review deleted", null));
    }

    @GetMapping
    @Operation(summary = "Get user reviews")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMyReviews(
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.getUserReviews(user.getId())));
    }
}