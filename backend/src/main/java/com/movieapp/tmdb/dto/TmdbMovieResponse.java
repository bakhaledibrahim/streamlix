package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public class TmdbMovieResponse {

    private Long id;
    private String title;
    @JsonProperty("name")
    private String name;
    @JsonProperty("original_title")
    private String originalTitle;
    private String overview;
    @JsonProperty("poster_path")
    private String posterPath;
    @JsonProperty("backdrop_path")
    private String backdropPath;
    @JsonProperty("release_date")
    private String releaseDate;
    @JsonProperty("first_air_date")
    private String firstAirDate;
    @JsonProperty("vote_average")
    private Double voteAverage;
    @JsonProperty("vote_count")
    private Long voteCount;
    @JsonProperty("popularity")
    private Double popularity;
    @JsonProperty("genre_ids")
    private List<Long> genreIds;
    private String status;
    private String tagline;
    @JsonProperty("original_language")
    private String originalLanguage;
    @JsonProperty("runtime")
    private Integer runtime;
    private Long budget;
    private Long revenue;
    @JsonProperty("homepage")
    private String homepage;
    @JsonProperty("imdb_id")
    private String imdbId;
    private Boolean adult;
    private Boolean video;
    @JsonProperty("profile_path")
    private String profilePath;
    @JsonProperty("media_type")
    private String mediaType;

    private List<TmdbGenre> genres;
    @JsonProperty("production_companies")
    private List<TmdbProductionCompany> productionCompanies;
    @JsonProperty("production_countries")
    private List<TmdbProductionCountry> productionCountries;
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
    @JsonProperty("release_dates")
    private TmdbReleaseDatesResponse releaseDates;
    @JsonProperty("watch_providers")
    private TmdbWatchProviderResponse watchProviders;
    @JsonProperty("external_ids")
    private TmdbExternalIds externalIds;
    @JsonProperty("keywords")
    private TmdbKeywordsResponse keywords;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getOriginalTitle() { return originalTitle; }
    public void setOriginalTitle(String originalTitle) { this.originalTitle = originalTitle; }
    public String getOverview() { return overview; }
    public void setOverview(String overview) { this.overview = overview; }
    public String getPosterPath() { return posterPath; }
    public void setPosterPath(String posterPath) { this.posterPath = posterPath; }
    public String getBackdropPath() { return backdropPath; }
    public void setBackdropPath(String backdropPath) { this.backdropPath = backdropPath; }
    public String getReleaseDate() { return releaseDate; }
    public void setReleaseDate(String releaseDate) { this.releaseDate = releaseDate; }
    public String getFirstAirDate() { return firstAirDate; }
    public void setFirstAirDate(String firstAirDate) { this.firstAirDate = firstAirDate; }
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
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }
    public String getOriginalLanguage() { return originalLanguage; }
    public void setOriginalLanguage(String originalLanguage) { this.originalLanguage = originalLanguage; }
    public Integer getRuntime() { return runtime; }
    public void setRuntime(Integer runtime) { this.runtime = runtime; }
    public Long getBudget() { return budget; }
    public void setBudget(Long budget) { this.budget = budget; }
    public Long getRevenue() { return revenue; }
    public void setRevenue(Long revenue) { this.revenue = revenue; }
    public String getHomepage() { return homepage; }
    public void setHomepage(String homepage) { this.homepage = homepage; }
    public String getImdbId() { return imdbId; }
    public void setImdbId(String imdbId) { this.imdbId = imdbId; }
    public Boolean getAdult() { return adult; }
    public void setAdult(Boolean adult) { this.adult = adult; }
    public Boolean getVideo() { return video; }
    public void setVideo(Boolean video) { this.video = video; }
    public String getMediaType() { return mediaType; }
    public void setMediaType(String mediaType) { this.mediaType = mediaType; }
    public String getProfilePath() { return profilePath; }
    public void setProfilePath(String profilePath) { this.profilePath = profilePath; }
    public List<TmdbGenre> getGenres() { return genres; }
    public void setGenres(List<TmdbGenre> genres) { this.genres = genres; }
    public List<TmdbProductionCompany> getProductionCompanies() { return productionCompanies; }
    public void setProductionCompanies(List<TmdbProductionCompany> productionCompanies) { this.productionCompanies = productionCompanies; }
    public List<TmdbProductionCountry> getProductionCountries() { return productionCountries; }
    public void setProductionCountries(List<TmdbProductionCountry> productionCountries) { this.productionCountries = productionCountries; }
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
    public TmdbReleaseDatesResponse getReleaseDates() { return releaseDates; }
    public void setReleaseDates(TmdbReleaseDatesResponse releaseDates) { this.releaseDates = releaseDates; }
    public TmdbWatchProviderResponse getWatchProviders() { return watchProviders; }
    public void setWatchProviders(TmdbWatchProviderResponse watchProviders) { this.watchProviders = watchProviders; }
    public TmdbExternalIds getExternalIds() { return externalIds; }
    public void setExternalIds(TmdbExternalIds externalIds) { this.externalIds = externalIds; }
    public TmdbKeywordsResponse getKeywords() { return keywords; }
    public void setKeywords(TmdbKeywordsResponse keywords) { this.keywords = keywords; }
}