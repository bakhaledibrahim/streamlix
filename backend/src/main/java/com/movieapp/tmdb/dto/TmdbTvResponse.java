package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public class TmdbTvResponse {

    private Long id;
    private String name;
    @JsonProperty("original_name")
    private String originalName;
    private String overview;
    @JsonProperty("poster_path")
    private String posterPath;
    @JsonProperty("backdrop_path")
    private String backdropPath;
    @JsonProperty("first_air_date")
    private String firstAirDate;
    @JsonProperty("last_air_date")
    private String lastAirDate;
    @JsonProperty("vote_average")
    private Double voteAverage;
    @JsonProperty("vote_count")
    private Long voteCount;
    @JsonProperty("popularity")
    private Double popularity;
    @JsonProperty("genre_ids")
    private List<Long> genreIds;
    private String status;
    private String type;
    private String tagline;
    @JsonProperty("original_language")
    private String originalLanguage;
    @JsonProperty("number_of_seasons")
    private Integer numberOfSeasons;
    @JsonProperty("number_of_episodes")
    private Integer numberOfEpisodes;
    @JsonProperty("episode_run_time")
    private List<Integer> episodeRunTime;
    @JsonProperty("in_production")
    private Boolean inProduction;
    @JsonProperty("media_type")
    private String mediaType;
    @JsonProperty("origin_country")
    private List<String> originCountry;

    private List<TmdbGenre> genres;
    private List<TmdbNetwork> networks;
    private List<TmdbSeason> seasons;
    private List<TmdbCreatedBy> createdBy;
    @JsonProperty("production_companies")
    private List<TmdbProductionCompany> productionCompanies;
    @JsonProperty("spoken_languages")
    private List<TmdbSpokenLanguage> spokenLanguages;

    @JsonProperty("videos")
    private TmdbVideoResponse videos;
    @JsonProperty("images")
    private TmdbImageResponse images;
    @JsonProperty("credits")
    private TmdbCreditResponse credits;
    @JsonProperty("similar")
    private TmdbPaginatedResponse similar;
    @JsonProperty("recommendations")
    private TmdbPaginatedResponse recommendations;
    @JsonProperty("external_ids")
    private TmdbExternalIds externalIds;
    @JsonProperty("keywords")
    private TmdbKeywordsResponse keywords;
    @JsonProperty("watch_providers")
    private TmdbWatchProviderResponse watchProviders;
    @JsonProperty("content_ratings")
    private TmdbContentRatingsResponse contentRatings;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getOriginalName() { return originalName; }
    public void setOriginalName(String originalName) { this.originalName = originalName; }
    public String getOverview() { return overview; }
    public void setOverview(String overview) { this.overview = overview; }
    public String getPosterPath() { return posterPath; }
    public void setPosterPath(String posterPath) { this.posterPath = posterPath; }
    public String getBackdropPath() { return backdropPath; }
    public void setBackdropPath(String backdropPath) { this.backdropPath = backdropPath; }
    public String getFirstAirDate() { return firstAirDate; }
    public void setFirstAirDate(String firstAirDate) { this.firstAirDate = firstAirDate; }
    public String getLastAirDate() { return lastAirDate; }
    public void setLastAirDate(String lastAirDate) { this.lastAirDate = lastAirDate; }
    public Double getVoteAverage() { return voteAverage; }
    public void setVoteAverage(Double voteAverage) { this.voteAverage = voteAverage; }
    public Long getVoteCount() { return voteCount; }
    public void setVoteCount(Long voteCount) { this.voteCount = voteCount; }
    public Double getPopularity() { return popularity; }
    public void setPopularity(Double popularity) { this.popularity = popularity; }
    public List<Long> getGenreIds() { return genreIds; }
    public void setGenreIds(List<Long> genreIds) { this.genreIds = genreIds; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }
    public String getOriginalLanguage() { return originalLanguage; }
    public void setOriginalLanguage(String originalLanguage) { this.originalLanguage = originalLanguage; }
    public Integer getNumberOfSeasons() { return numberOfSeasons; }
    public void setNumberOfSeasons(Integer numberOfSeasons) { this.numberOfSeasons = numberOfSeasons; }
    public Integer getNumberOfEpisodes() { return numberOfEpisodes; }
    public void setNumberOfEpisodes(Integer numberOfEpisodes) { this.numberOfEpisodes = numberOfEpisodes; }
    public List<Integer> getEpisodeRunTime() { return episodeRunTime; }
    public void setEpisodeRunTime(List<Integer> episodeRunTime) { this.episodeRunTime = episodeRunTime; }
    public Boolean getInProduction() { return inProduction; }
    public void setInProduction(Boolean inProduction) { this.inProduction = inProduction; }
    public String getMediaType() { return mediaType; }
    public void setMediaType(String mediaType) { this.mediaType = mediaType; }
    public List<String> getOriginCountry() { return originCountry; }
    public void setOriginCountry(List<String> originCountry) { this.originCountry = originCountry; }
    public List<TmdbGenre> getGenres() { return genres; }
    public void setGenres(List<TmdbGenre> genres) { this.genres = genres; }
    public List<TmdbNetwork> getNetworks() { return networks; }
    public void setNetworks(List<TmdbNetwork> networks) { this.networks = networks; }
    public List<TmdbSeason> getSeasons() { return seasons; }
    public void setSeasons(List<TmdbSeason> seasons) { this.seasons = seasons; }
    public List<TmdbCreatedBy> getCreatedBy() { return createdBy; }
    public void setCreatedBy(List<TmdbCreatedBy> createdBy) { this.createdBy = createdBy; }
    public List<TmdbProductionCompany> getProductionCompanies() { return productionCompanies; }
    public void setProductionCompanies(List<TmdbProductionCompany> productionCompanies) { this.productionCompanies = productionCompanies; }
    public List<TmdbSpokenLanguage> getSpokenLanguages() { return spokenLanguages; }
    public void setSpokenLanguages(List<TmdbSpokenLanguage> spokenLanguages) { this.spokenLanguages = spokenLanguages; }
    public TmdbVideoResponse getVideos() { return videos; }
    public void setVideos(TmdbVideoResponse videos) { this.videos = videos; }
    public TmdbImageResponse getImages() { return images; }
    public void setImages(TmdbImageResponse images) { this.images = images; }
    public TmdbCreditResponse getCredits() { return credits; }
    public void setCredits(TmdbCreditResponse credits) { this.credits = credits; }
    public TmdbPaginatedResponse getSimilar() { return similar; }
    public void setSimilar(TmdbPaginatedResponse similar) { this.similar = similar; }
    public TmdbPaginatedResponse getRecommendations() { return recommendations; }
    public void setRecommendations(TmdbPaginatedResponse recommendations) { this.recommendations = recommendations; }
    public TmdbExternalIds getExternalIds() { return externalIds; }
    public void setExternalIds(TmdbExternalIds externalIds) { this.externalIds = externalIds; }
    public TmdbKeywordsResponse getKeywords() { return keywords; }
    public void setKeywords(TmdbKeywordsResponse keywords) { this.keywords = keywords; }
    public TmdbWatchProviderResponse getWatchProviders() { return watchProviders; }
    public void setWatchProviders(TmdbWatchProviderResponse watchProviders) { this.watchProviders = watchProviders; }
    public TmdbContentRatingsResponse getContentRatings() { return contentRatings; }
    public void setContentRatings(TmdbContentRatingsResponse contentRatings) { this.contentRatings = contentRatings; }

    public static class TmdbNetwork {
        private Long id;
        private String name;
        @JsonProperty("logo_path")
        private String logoPath;
        @JsonProperty("origin_country")
        private String originCountry;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getLogoPath() { return logoPath; }
        public void setLogoPath(String logoPath) { this.logoPath = logoPath; }
        public String getOriginCountry() { return originCountry; }
        public void setOriginCountry(String originCountry) { this.originCountry = originCountry; }
    }

    public static class TmdbSeason {
        private Long id;
        @JsonProperty("air_date")
        private String airDate;
        @JsonProperty("episode_count")
        private Integer episodeCount;
        private String name;
        private String overview;
        @JsonProperty("poster_path")
        private String posterPath;
        @JsonProperty("season_number")
        private Integer seasonNumber;
        @JsonProperty("vote_average")
        private Double voteAverage;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getAirDate() { return airDate; }
        public void setAirDate(String airDate) { this.airDate = airDate; }
        public Integer getEpisodeCount() { return episodeCount; }
        public void setEpisodeCount(Integer episodeCount) { this.episodeCount = episodeCount; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getOverview() { return overview; }
        public void setOverview(String overview) { this.overview = overview; }
        public String getPosterPath() { return posterPath; }
        public void setPosterPath(String posterPath) { this.posterPath = posterPath; }
        public Integer getSeasonNumber() { return seasonNumber; }
        public void setSeasonNumber(Integer seasonNumber) { this.seasonNumber = seasonNumber; }
        public Double getVoteAverage() { return voteAverage; }
        public void setVoteAverage(Double voteAverage) { this.voteAverage = voteAverage; }
    }

    public static class TmdbCreatedBy {
        private Long id;
        @JsonProperty("credit_id")
        private String creditId;
        private String name;
        private Integer gender;
        @JsonProperty("profile_path")
        private String profilePath;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getCreditId() { return creditId; }
        public void setCreditId(String creditId) { this.creditId = creditId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Integer getGender() { return gender; }
        public void setGender(Integer gender) { this.gender = gender; }
        public String getProfilePath() { return profilePath; }
        public void setProfilePath(String profilePath) { this.profilePath = profilePath; }
    }
}