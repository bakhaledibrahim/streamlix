package com.movieapp.tmdb.dto;

import java.util.List;

public class TmdbImageResponse {
    private List<TmdbImage> backdrops;
    private List<TmdbImage> posters;
    private List<TmdbImage> logos;

    public List<TmdbImage> getBackdrops() { return backdrops; }
    public void setBackdrops(List<TmdbImage> backdrops) { this.backdrops = backdrops; }
    public List<TmdbImage> getPosters() { return posters; }
    public void setPosters(List<TmdbImage> posters) { this.posters = posters; }
    public List<TmdbImage> getLogos() { return logos; }
    public void setLogos(List<TmdbImage> logos) { this.logos = logos; }

    public static class TmdbImage {
        @com.fasterxml.jackson.annotation.JsonProperty("aspect_ratio")
        private Double aspectRatio;
        private Integer height;
        @com.fasterxml.jackson.annotation.JsonProperty("iso_639_1")
        private String iso639_1;
        @com.fasterxml.jackson.annotation.JsonProperty("file_path")
        private String filePath;
        @com.fasterxml.jackson.annotation.JsonProperty("vote_average")
        private Double voteAverage;
        @com.fasterxml.jackson.annotation.JsonProperty("vote_count")
        private Integer voteCount;
        private Integer width;

        public Double getAspectRatio() { return aspectRatio; }
        public void setAspectRatio(Double aspectRatio) { this.aspectRatio = aspectRatio; }
        public Integer getHeight() { return height; }
        public void setHeight(Integer height) { this.height = height; }
        public String getIso639_1() { return iso639_1; }
        public void setIso639_1(String iso639_1) { this.iso639_1 = iso639_1; }
        public String getFilePath() { return filePath; }
        public void setFilePath(String filePath) { this.filePath = filePath; }
        public Double getVoteAverage() { return voteAverage; }
        public void setVoteAverage(Double voteAverage) { this.voteAverage = voteAverage; }
        public Integer getVoteCount() { return voteCount; }
        public void setVoteCount(Integer voteCount) { this.voteCount = voteCount; }
        public Integer getWidth() { return width; }
        public void setWidth(Integer width) { this.width = width; }
    }
}