package com.movieapp.tmdb.dto;

import java.util.List;

public class TmdbReleaseDatesResponse {
    private List<TmdbReleaseDateItem> results;

    public List<TmdbReleaseDateItem> getResults() { return results; }
    public void setResults(List<TmdbReleaseDateItem> results) { this.results = results; }

    public static class TmdbReleaseDateItem {
        @com.fasterxml.jackson.annotation.JsonProperty("iso_3166_1")
        private String iso3166_1;
        @com.fasterxml.jackson.annotation.JsonProperty("release_dates")
        private List<TmdbReleaseDate> releaseDates;

        public String getIso3166_1() { return iso3166_1; }
        public void setIso3166_1(String iso3166_1) { this.iso3166_1 = iso3166_1; }
        public List<TmdbReleaseDate> getReleaseDates() { return releaseDates; }
        public void setReleaseDates(List<TmdbReleaseDate> releaseDates) { this.releaseDates = releaseDates; }
    }

    public static class TmdbReleaseDate {
        private String certification;
        private String descriptor;
        private String type;
        private String note;
        @com.fasterxml.jackson.annotation.JsonProperty("release_date")
        private String releaseDate;

        public String getCertification() { return certification; }
        public void setCertification(String certification) { this.certification = certification; }
        public String getDescriptor() { return descriptor; }
        public void setDescriptor(String descriptor) { this.descriptor = descriptor; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getNote() { return note; }
        public void setNote(String note) { this.note = note; }
        public String getReleaseDate() { return releaseDate; }
        public void setReleaseDate(String releaseDate) { this.releaseDate = releaseDate; }
    }
}