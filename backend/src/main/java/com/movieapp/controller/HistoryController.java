package com.movieapp.controller;

import com.movieapp.common.ApiResponse;
import com.movieapp.history.HistoryService;
import com.movieapp.security.CurrentUser;
import com.movieapp.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/history")
@Tag(name = "History", description = "User viewing history management")
public class HistoryController {

    private final HistoryService historyService;

    public HistoryController(HistoryService historyService) {
        this.historyService = historyService;
    }

    @PostMapping
    @Operation(summary = "Record a viewing history entry")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addEntry(
            @CurrentUser UserPrincipal user,
            @RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(ApiResponse.success(historyService.addEntry(user.getId(), request)));
    }

    @GetMapping
    @Operation(summary = "Get user viewing history")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getHistory(
            @CurrentUser UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(historyService.getUserHistory(user.getId())));
    }

    @DeleteMapping
    @Operation(summary = "Clear user viewing history")
    public ResponseEntity<ApiResponse<Void>> clearHistory(@CurrentUser UserPrincipal user) {
        historyService.clearHistory(user.getId());
        return ResponseEntity.ok(ApiResponse.success("History cleared", null));
    }
}