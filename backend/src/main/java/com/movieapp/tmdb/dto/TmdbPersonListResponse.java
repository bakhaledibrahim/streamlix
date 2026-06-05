package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TmdbPersonListResponse {
    private int page;
    @JsonProperty("total_pages")
    private int totalPages;
    @JsonProperty("total_results")
    private long totalResults;
    private List<TmdbPersonListItem> results;

    public int getPage() { return page; }
    public void setPage(int page) { this.page = page; }
    public int getTotalPages() { return totalPages; }
    public void setTotalPages(int totalPages) { this.totalPages = totalPages; }
    public long getTotalResults() { return totalResults; }
    public void setTotalResults(long totalResults) { this.totalResults = totalResults; }
    public List<TmdbPersonListItem> getResults() { return results; }
    public void setResults(List<TmdbPersonListItem> results) { this.results = results; }

    public static class TmdbPersonListItem {
        private Long id;
        private String name;
        @JsonProperty("profile_path")
        private String profilePath;
        private Boolean adult;
        private Double popularity;
        @JsonProperty("known_for_department")
        private String knownForDepartment;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getProfilePath() { return profilePath; }
        public void setProfilePath(String profilePath) { this.profilePath = profilePath; }
        public Boolean getAdult() { return adult; }
        public void setAdult(Boolean adult) { this.adult = adult; }
        public Double getPopularity() { return popularity; }
        public void setPopularity(Double popularity) { this.popularity = popularity; }
        public String getKnownForDepartment() { return knownForDepartment; }
        public void setKnownForDepartment(String knownForDepartment) { this.knownForDepartment = knownForDepartment; }
    }
}
