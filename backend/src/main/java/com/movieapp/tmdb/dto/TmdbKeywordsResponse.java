package com.movieapp.tmdb.dto;

import java.util.List;

public class TmdbKeywordsResponse {
    private List<TmdbKeyword> keywords;
    private List<TmdbKeyword> results;

    public List<TmdbKeyword> getKeywords() { return keywords; }
    public void setKeywords(List<TmdbKeyword> keywords) { this.keywords = keywords; }
    public List<TmdbKeyword> getResults() { return results; }
    public void setResults(List<TmdbKeyword> results) { this.results = results; }

    public static class TmdbKeyword {
        private Long id;
        private String name;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }
}