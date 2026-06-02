package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TmdbEpisodeResponse {
    private Long id;
    private String name;
    private String overview;
    @JsonProperty("air_date")
    private String airDate;
    @JsonProperty("episode_number")
    private Integer episodeNumber;
    @JsonProperty("season_number")
    private Integer seasonNumber;
    @JsonProperty("still_path")
    private String stillPath;
    @JsonProperty("vote_average")
    private Double voteAverage;
    @JsonProperty("vote_count")
    private Integer voteCount;
    @JsonProperty("runtime")
    private Integer runtime;
    @JsonProperty("show_id")
    private Long showId;
    @JsonProperty("production_code")
    private String productionCode;
    private List<TmdbCrewMember> crew;
    private List<TmdbGuestStar> guestStars;
    @JsonProperty("external_ids")
    private TmdbExternalIds externalIds;
    private TmdbVideoResponse videos;
    private TmdbImageResponse images;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getOverview() { return overview; }
    public void setOverview(String overview) { this.overview = overview; }
    public String getAirDate() { return airDate; }
    public void setAirDate(String airDate) { this.airDate = airDate; }
    public Integer getEpisodeNumber() { return episodeNumber; }
    public void setEpisodeNumber(Integer episodeNumber) { this.episodeNumber = episodeNumber; }
    public Integer getSeasonNumber() { return seasonNumber; }
    public void setSeasonNumber(Integer seasonNumber) { this.seasonNumber = seasonNumber; }
    public String getStillPath() { return stillPath; }
    public void setStillPath(String stillPath) { this.stillPath = stillPath; }
    public Double getVoteAverage() { return voteAverage; }
    public void setVoteAverage(Double voteAverage) { this.voteAverage = voteAverage; }
    public Integer getVoteCount() { return voteCount; }
    public void setVoteCount(Integer voteCount) { this.voteCount = voteCount; }
    public Integer getRuntime() { return runtime; }
    public void setRuntime(Integer runtime) { this.runtime = runtime; }
    public Long getShowId() { return showId; }
    public void setShowId(Long showId) { this.showId = showId; }
    public String getProductionCode() { return productionCode; }
    public void setProductionCode(String productionCode) { this.productionCode = productionCode; }
    public List<TmdbCrewMember> getCrew() { return crew; }
    public void setCrew(List<TmdbCrewMember> crew) { this.crew = crew; }
    public List<TmdbGuestStar> getGuestStars() { return guestStars; }
    public void setGuestStars(List<TmdbGuestStar> guestStars) { this.guestStars = guestStars; }
    public TmdbExternalIds getExternalIds() { return externalIds; }
    public void setExternalIds(TmdbExternalIds externalIds) { this.externalIds = externalIds; }
    public TmdbVideoResponse getVideos() { return videos; }
    public void setVideos(TmdbVideoResponse videos) { this.videos = videos; }
    public TmdbImageResponse getImages() { return images; }
    public void setImages(TmdbImageResponse images) { this.images = images; }

    public static class TmdbCrewMember {
        private Long id;
        private String name;
        private String job;
        private String department;
        @JsonProperty("profile_path")
        private String profilePath;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getJob() { return job; }
        public void setJob(String job) { this.job = job; }
        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }
        public String getProfilePath() { return profilePath; }
        public void setProfilePath(String profilePath) { this.profilePath = profilePath; }
    }

    public static class TmdbGuestStar {
        private Long id;
        private String name;
        private String character;
        @JsonProperty("profile_path")
        private String profilePath;
        private Integer order;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCharacter() { return character; }
        public void setCharacter(String character) { this.character = character; }
        public String getProfilePath() { return profilePath; }
        public void setProfilePath(String profilePath) { this.profilePath = profilePath; }
        public Integer getOrder() { return order; }
        public void setOrder(Integer order) { this.order = order; }
    }
}