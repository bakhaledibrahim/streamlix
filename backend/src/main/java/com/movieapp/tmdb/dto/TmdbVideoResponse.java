package com.movieapp.tmdb.dto;

import java.util.List;

public class TmdbVideoResponse {
    private List<TmdbVideo> results;

    public List<TmdbVideo> getResults() { return results; }
    public void setResults(List<TmdbVideo> results) { this.results = results; }

    public static class TmdbVideo {
        private String id;
        private String key;
        private String name;
        private String site;
        private String type;
        @com.fasterxml.jackson.annotation.JsonProperty("official")
        private Boolean official;
        @com.fasterxml.jackson.annotation.JsonProperty("published_at")
        private String publishedAt;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getKey() { return key; }
        public void setKey(String key) { this.key = key; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getSite() { return site; }
        public void setSite(String site) { this.site = site; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public Boolean getOfficial() { return official; }
        public void setOfficial(Boolean official) { this.official = official; }
        public String getPublishedAt() { return publishedAt; }
        public void setPublishedAt(String publishedAt) { this.publishedAt = publishedAt; }
    }
}