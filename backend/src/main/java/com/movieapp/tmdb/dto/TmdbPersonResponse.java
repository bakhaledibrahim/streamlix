package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TmdbPersonResponse {
    private Long id;
    private String name;
    @JsonProperty("known_for_department")
    private String knownForDepartment;
    private String biography;
    private String birthday;
    private String deathday;
    private String gender;
    @JsonProperty("place_of_birth")
    private String placeOfBirth;
    private Double popularity;
    @JsonProperty("profile_path")
    private String profilePath;
    private Boolean adult;
    @JsonProperty("also_known_as")
    private List<String> alsoKnownAs;
    @JsonProperty("imdb_id")
    private String imdbId;
    private String homepage;
    @JsonProperty("known_for")
    private List<TmdbMovieResponse> knownFor;

    @JsonProperty("movie_credits")
    private TmdbPersonCredits movieCredits;
    @JsonProperty("tv_credits")
    private TmdbPersonCredits tvCredits;
    private TmdbImageResponse images;
    @JsonProperty("external_ids")
    private TmdbExternalIds externalIds;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getKnownForDepartment() { return knownForDepartment; }
    public void setKnownForDepartment(String knownForDepartment) { this.knownForDepartment = knownForDepartment; }
    public String getBiography() { return biography; }
    public void setBiography(String biography) { this.biography = biography; }
    public String getBirthday() { return birthday; }
    public void setBirthday(String birthday) { this.birthday = birthday; }
    public String getDeathday() { return deathday; }
    public void setDeathday(String deathday) { this.deathday = deathday; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getPlaceOfBirth() { return placeOfBirth; }
    public void setPlaceOfBirth(String placeOfBirth) { this.placeOfBirth = placeOfBirth; }
    public Double getPopularity() { return popularity; }
    public void setPopularity(Double popularity) { this.popularity = popularity; }
    public String getProfilePath() { return profilePath; }
    public void setProfilePath(String profilePath) { this.profilePath = profilePath; }
    public Boolean getAdult() { return adult; }
    public void setAdult(Boolean adult) { this.adult = adult; }
    public List<String> getAlsoKnownAs() { return alsoKnownAs; }
    public void setAlsoKnownAs(List<String> alsoKnownAs) { this.alsoKnownAs = alsoKnownAs; }
    public String getImdbId() { return imdbId; }
    public void setImdbId(String imdbId) { this.imdbId = imdbId; }
    public String getHomepage() { return homepage; }
    public void setHomepage(String homepage) { this.homepage = homepage; }
    public List<TmdbMovieResponse> getKnownFor() { return knownFor; }
    public void setKnownFor(List<TmdbMovieResponse> knownFor) { this.knownFor = knownFor; }
    public TmdbPersonCredits getMovieCredits() { return movieCredits; }
    public void setMovieCredits(TmdbPersonCredits movieCredits) { this.movieCredits = movieCredits; }
    public TmdbPersonCredits getTvCredits() { return tvCredits; }
    public void setTvCredits(TmdbPersonCredits tvCredits) { this.tvCredits = tvCredits; }
    public TmdbImageResponse getImages() { return images; }
    public void setImages(TmdbImageResponse images) { this.images = images; }
    public TmdbExternalIds getExternalIds() { return externalIds; }
    public void setExternalIds(TmdbExternalIds externalIds) { this.externalIds = externalIds; }

    public static class TmdbPersonCredits {
        private List<TmdbCastCredit> cast;
        private List<TmdbCrewCredit> crew;

        public List<TmdbCastCredit> getCast() { return cast; }
        public void setCast(List<TmdbCastCredit> cast) { this.cast = cast; }
        public List<TmdbCrewCredit> getCrew() { return crew; }
        public void setCrew(List<TmdbCrewCredit> crew) { this.crew = crew; }
    }

    public static class TmdbCastCredit {
        private Long id;
        private String title;
        private String name;
        private String character;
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
        private Double popularity;
        @JsonProperty("genre_ids")
        private List<Long> genreIds;
        private String overview;
        @JsonProperty("media_type")
        private String mediaType;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCharacter() { return character; }
        public void setCharacter(String character) { this.character = character; }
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
        public String getOverview() { return overview; }
        public void setOverview(String overview) { this.overview = overview; }
        public String getMediaType() { return mediaType; }
        public void setMediaType(String mediaType) { this.mediaType = mediaType; }
    }

    public static class TmdbCrewCredit {
        private Long id;
        private String title;
        private String name;
        private String job;
        private String department;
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
        private Double popularity;
        @JsonProperty("genre_ids")
        private List<Long> genreIds;
        private String overview;
        @JsonProperty("media_type")
        private String mediaType;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getJob() { return job; }
        public void setJob(String job) { this.job = job; }
        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }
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
        public String getOverview() { return overview; }
        public void setOverview(String overview) { this.overview = overview; }
        public String getMediaType() { return mediaType; }
        public void setMediaType(String mediaType) { this.mediaType = mediaType; }
    }
}