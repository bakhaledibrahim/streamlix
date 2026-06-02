package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TmdbSeasonResponse {
    private Long id;
    @JsonProperty("air_date")
    private String airDate;
    private List<TmdbEpisodeResponse> episodes;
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
    public List<TmdbEpisodeResponse> getEpisodes() { return episodes; }
    public void setEpisodes(List<TmdbEpisodeResponse> episodes) { this.episodes = episodes; }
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