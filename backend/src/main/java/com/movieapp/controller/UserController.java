package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.dto.user.ChangePasswordRequest;
import com.movieapp.dto.user.UpdateProfileRequest;
import com.movieapp.dto.user.UserPreferenceRequest;
import com.movieapp.dto.user.UserPreferenceResponse;
import com.movieapp.dto.user.UserProfileResponse;
import com.movieapp.security.CurrentUser;
import com.movieapp.security.UserPrincipal;
import com.movieapp.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/users")
@Tag(name = "Users", description = "User profile management endpoints")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    @Operation(summary = "Get current user profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getMyProfile(@CurrentUser UserPrincipal currentUser) {
        UserProfileResponse profile = userService.getUserProfile(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping("/me")
    @Operation(summary = "Update current user profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody UpdateProfileRequest request) {
        UserProfileResponse profile = userService.updateProfile(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated", profile));
    }

    @PutMapping("/me/password")
    @Operation(summary = "Change current user password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Password changed", null));
    }

    @GetMapping("/me/preferences")
    @Operation(summary = "Get user preferences")
    public ResponseEntity<ApiResponse<UserPreferenceResponse>> getPreferences(@CurrentUser UserPrincipal currentUser) {
        UserPreferenceResponse prefs = userService.getPreferences(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(prefs));
    }

    @PutMapping("/me/preferences")
    @Operation(summary = "Update user preferences")
    public ResponseEntity<ApiResponse<UserPreferenceResponse>> updatePreferences(
            @CurrentUser UserPrincipal currentUser,
            @Valid @RequestBody UserPreferenceRequest request) {
        UserPreferenceResponse prefs = userService.updatePreferences(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Preferences updated", prefs));
    }

    @DeleteMapping("/me")
    @Operation(summary = "Delete current user account")
    public ResponseEntity<ApiResponse<Void>> deleteAccount(@CurrentUser UserPrincipal currentUser) {
        userService.deleteAccount(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Account deleted", null));
    }
}
