package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.security.CurrentUser;
import com.movieapp.security.UserPrincipal;
import com.movieapp.watchlist.WatchlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/watchlist")
@Tag(name = "Watchlist", description = "User watchlist management")
public class WatchlistController {

    private final WatchlistService watchlistService;

    public WatchlistController(WatchlistService watchlistService) {
        this.watchlistService = watchlistService;
    }

    @PostMapping("/movie/{id}")
    @Operation(summary = "Add movie to watchlist")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addMovieToWatchlist(
            @CurrentUser UserPrincipal user, @PathVariable Long id,
            @RequestParam String title, @RequestParam(defaultValue = "") String poster) {
        return ResponseEntity.ok(ApiResponse.success(
                watchlistService.addToWatchlist(user.getId(), "movie", id, title, poster)));
    }

    @PostMapping("/tv/{id}")
    @Operation(summary = "Add TV series to watchlist")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addTvToWatchlist(
            @CurrentUser UserPrincipal user, @PathVariable Long id,
            @RequestParam String title, @RequestParam(defaultValue = "") String poster) {
        return ResponseEntity.ok(ApiResponse.success(
                watchlistService.addToWatchlist(user.getId(), "tv", id, title, poster)));
    }

    @DeleteMapping("/movie/{id}")
    @Operation(summary = "Remove movie from watchlist")
    public ResponseEntity<ApiResponse<Void>> removeMovieFromWatchlist(
            @CurrentUser UserPrincipal user, @PathVariable Long id) {
        watchlistService.removeFromWatchlist(user.getId(), "movie", id);
        return ResponseEntity.ok(ApiResponse.success("Removed from watchlist", null));
    }

    @DeleteMapping("/tv/{id}")
    @Operation(summary = "Remove TV series from watchlist")
    public ResponseEntity<ApiResponse<Void>> removeTvFromWatchlist(
            @CurrentUser UserPrincipal user, @PathVariable Long id) {
        watchlistService.removeFromWatchlist(user.getId(), "tv", id);
        return ResponseEntity.ok(ApiResponse.success("Removed from watchlist", null));
    }

    @GetMapping
    @Operation(summary = "Get user watchlist")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getWatchlist(
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(watchlistService.getUserWatchlist(user.getId())));
    }
}