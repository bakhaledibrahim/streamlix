package com.movieapp.tmdb.dto;

import java.util.List;

public class TmdbContentRatingsResponse {
    private List<TmdbContentRating> results;

    public List<TmdbContentRating> getResults() { return results; }
    public void setResults(List<TmdbContentRating> results) { this.results = results; }

    public static class TmdbContentRating {
        private String descriptor;
        @com.fasterxml.jackson.annotation.JsonProperty("iso_3166_1")
        private String iso3166_1;
        private String rating;

        public String getDescriptor() { return descriptor; }
        public void setDescriptor(String descriptor) { this.descriptor = descriptor; }
        public String getIso3166_1() { return iso3166_1; }
        public void setIso3166_1(String iso3166_1) { this.iso3166_1 = iso3166_1; }
        public String getRating() { return rating; }
        public void setRating(String rating) { this.rating = rating; }
    }
}