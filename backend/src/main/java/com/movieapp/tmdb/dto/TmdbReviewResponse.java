package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class TmdbReviewResponse {
    private String id;
    private String author;
    @JsonProperty("content")
    private String content;
    @JsonProperty("created_at")
    private String createdAt;
    @JsonProperty("updated_at")
    private String updatedAt;
    @JsonProperty("url")
    private String url;
    @JsonProperty("author_details")
    private TmdbReviewAuthorDetails authorDetails;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public TmdbReviewAuthorDetails getAuthorDetails() { return authorDetails; }
    public void setAuthorDetails(TmdbReviewAuthorDetails authorDetails) { this.authorDetails = authorDetails; }

    public static class TmdbReviewAuthorDetails {
        private String name;
        private String username;
        @JsonProperty("avatar_path")
        private String avatarPath;
        private Double rating;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getAvatarPath() { return avatarPath; }
        public void setAvatarPath(String avatarPath) { this.avatarPath = avatarPath; }
        public Double getRating() { return rating; }
        public void setRating(Double rating) { this.rating = rating; }
    }
}
