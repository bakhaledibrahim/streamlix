package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.dto.auth.*;
import com.movieapp.security.CurrentUser;
import com.movieapp.service.AuthService;
import com.movieapp.service.ClientDeviceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/auth")
@Tag(name = "Authentication", description = "Authentication and authorization endpoints")
public class AuthController {

    private final AuthService authService;
    private final ClientDeviceService clientDeviceService;

    public AuthController(AuthService authService, ClientDeviceService clientDeviceService) {
        this.authService = authService;
        this.clientDeviceService = clientDeviceService;
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new user")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest httpRequest) {
        String userAgent = httpRequest.getHeader("User-Agent");
        String ipAddress = extractIp(httpRequest);
        AuthResponse response = authService.register(request, userAgent, ipAddress);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Registration successful", response));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user and return tokens")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {
        String userAgent = httpRequest.getHeader("User-Agent");
        String ipAddress = extractIp(httpRequest);
        AuthResponse response = authService.login(request, userAgent, ipAddress);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh access token")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(
            @Valid @RequestBody RefreshTokenRequest request) {
        AuthResponse response = authService.refreshToken(request);
        return ResponseEntity.ok(ApiResponse.success("Token refreshed successfully", response));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout and invalidate refresh token")
    public ResponseEntity<ApiResponse<Void>> logout(@CurrentUser com.movieapp.security.UserPrincipal user) {
        authService.logout(user.getId());
        return ResponseEntity.ok(ApiResponse.success("Logout successful", null));
    }

    @GetMapping("/devices")
    @Operation(summary = "List all devices for current user")
    public ResponseEntity<ApiResponse<List<DeviceResponse>>> getDevices(
            @CurrentUser com.movieapp.security.UserPrincipal user) {
        List<DeviceResponse> devices = clientDeviceService.getUserDevices(user.getId());
        return ResponseEntity.ok(ApiResponse.success(devices));
    }

    @DeleteMapping("/devices/{id}")
    @Operation(summary = "Remove a device")
    public ResponseEntity<ApiResponse<Void>> removeDevice(
            @PathVariable Long id,
            @CurrentUser com.movieapp.security.UserPrincipal user) {
        clientDeviceService.removeDevice(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success("Device removed", null));
    }

    @PostMapping("/devices/{id}/trust")
    @Operation(summary = "Mark a device as trusted")
    public ResponseEntity<ApiResponse<Void>> trustDevice(
            @PathVariable Long id,
            @RequestParam(defaultValue = "true") boolean trusted,
            @CurrentUser com.movieapp.security.UserPrincipal user) {
        clientDeviceService.trustDevice(id, user.getId(), trusted);
        return ResponseEntity.ok(
                ApiResponse.success(trusted ? "Device trusted" : "Device untrusted", null));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request password reset email")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.success("If the email exists, a reset link has been sent", null));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using token")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.success("Password reset successful", null));
    }

    @PostMapping("/verify-email")
    @Operation(summary = "Verify email address")
    public ResponseEntity<ApiResponse<Void>> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        authService.verifyEmail(request.getToken());
        return ResponseEntity.ok(ApiResponse.success("Email verified successfully", null));
    }

    private String extractIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isBlank()) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isBlank()) {
            ip = request.getRemoteAddr();
        }
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}
