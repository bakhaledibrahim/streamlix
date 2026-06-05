package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.favorites.FavoriteService;
import com.movieapp.security.CurrentUser;
import com.movieapp.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/favorites")
@Tag(name = "Favorites", description = "User favorites management")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    @PostMapping("/movie/{id}")
    @Operation(summary = "Add movie to favorites")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addMovieFavorite(
            @CurrentUser UserPrincipal user, @PathVariable Long id,
            @RequestParam String title, @RequestParam(defaultValue = "") String poster) {
        return ResponseEntity.ok(ApiResponse.success(
                favoriteService.addFavorite(user.getId(), "movie", id, title, poster)));
    }

    @PostMapping("/tv/{id}")
    @Operation(summary = "Add TV series to favorites")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addTvFavorite(
            @CurrentUser UserPrincipal user, @PathVariable Long id,
            @RequestParam String title, @RequestParam(defaultValue = "") String poster) {
        return ResponseEntity.ok(ApiResponse.success(
                favoriteService.addFavorite(user.getId(), "tv", id, title, poster)));
    }

    @DeleteMapping("/movie/{id}")
    @Operation(summary = "Remove movie from favorites")
    public ResponseEntity<ApiResponse<Void>> removeMovieFavorite(
            @CurrentUser UserPrincipal user, @PathVariable Long id) {
        favoriteService.removeFavorite(user.getId(), "movie", id);
        return ResponseEntity.ok(ApiResponse.success("Removed from favorites", null));
    }

    @DeleteMapping("/tv/{id}")
    @Operation(summary = "Remove TV series from favorites")
    public ResponseEntity<ApiResponse<Void>> removeTvFavorite(
            @CurrentUser UserPrincipal user, @PathVariable Long id) {
        favoriteService.removeFavorite(user.getId(), "tv", id);
        return ResponseEntity.ok(ApiResponse.success("Removed from favorites", null));
    }

    @GetMapping
    @Operation(summary = "Get user favorites")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getFavorites(
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(favoriteService.getUserFavorites(user.getId())));
    }
}