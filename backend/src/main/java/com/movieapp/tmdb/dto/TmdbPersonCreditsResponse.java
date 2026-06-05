package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class TmdbPersonCreditsResponse {
    private Long id;
    private List<TmdbPersonResponse.TmdbCastCredit> cast;
    private List<TmdbPersonResponse.TmdbCrewCredit> crew;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public List<TmdbPersonResponse.TmdbCastCredit> getCast() { return cast; }
    public void setCast(List<TmdbPersonResponse.TmdbCastCredit> cast) { this.cast = cast; }
    public List<TmdbPersonResponse.TmdbCrewCredit> getCrew() { return crew; }
    public void setCrew(List<TmdbPersonResponse.TmdbCrewCredit> crew) { this.crew = crew; }
}
