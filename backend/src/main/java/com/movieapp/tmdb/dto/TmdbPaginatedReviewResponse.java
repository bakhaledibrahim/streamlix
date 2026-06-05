package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TmdbPaginatedReviewResponse {
    private int page;
    private List<TmdbReviewResponse> results;
    @JsonProperty("total_pages")
    private int totalPages;
    @JsonProperty("total_results")
    private long totalResults;

    public int getPage() { return page; }
    public void setPage(int page) { this.page = page; }
    public List<TmdbReviewResponse> getResults() { return results; }
    public void setResults(List<TmdbReviewResponse> results) { this.results = results; }
    public int getTotalPages() { return totalPages; }
    public void setTotalPages(int totalPages) { this.totalPages = totalPages; }
    public long getTotalResults() { return totalResults; }
    public void setTotalResults(long totalResults) { this.totalResults = totalResults; }
}
