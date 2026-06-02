package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.reviews.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@Tag(name = "Admin", description = "Administrative endpoints for moderation and management")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final ReviewService reviewService;

    public AdminController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping("/reviews/pending")
    @Operation(summary = "Get pending reviews for moderation")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getPendingReviews() {
        return ResponseEntity.ok(ApiResponse.success(reviewService.getPendingReviews()));
    }

    @PostMapping("/reviews/{id}/approve")
    @Operation(summary = "Approve a review")
    public ResponseEntity<ApiResponse<Void>> approveReview(@PathVariable Long id) {
        reviewService.approveReview(id);
        return ResponseEntity.ok(ApiResponse.success("Review approved", null));
    }

    @PostMapping("/reviews/{id}/flag")
    @Operation(summary = "Flag a review for inappropriate content")
    public ResponseEntity<ApiResponse<Void>> flagReview(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        reviewService.flagReview(id, request.getOrDefault("reason", "Flagged by admin"));
        return ResponseEntity.ok(ApiResponse.success("Review flagged", null));
    }
}