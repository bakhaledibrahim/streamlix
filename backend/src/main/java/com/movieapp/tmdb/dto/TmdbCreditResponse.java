package com.movieapp.tmdb.dto;

import java.util.List;

public class TmdbCreditResponse {
    private List<TmdbCast> cast;
    private List<TmdbCrew> crew;

    public List<TmdbCast> getCast() { return cast; }
    public void setCast(List<TmdbCast> cast) { this.cast = cast; }
    public List<TmdbCrew> getCrew() { return crew; }
    public void setCrew(List<TmdbCrew> crew) { this.crew = crew; }

    public static class TmdbCast {
        private Long id;
        private String name;
        private String character;
        @com.fasterxml.jackson.annotation.JsonProperty("profile_path")
        private String profilePath;
        private Integer order;
        @com.fasterxml.jackson.annotation.JsonProperty("known_for_department")
        private String knownForDepartment;
        @com.fasterxml.jackson.annotation.JsonProperty("original_name")
        private String originalName;
        private Double popularity;
        @com.fasterxml.jackson.annotation.JsonProperty("cast_id")
        private Long castId;
        @com.fasterxml.jackson.annotation.JsonProperty("credit_id")
        private String creditId;
        private Boolean adult;
        private Integer gender;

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
        public String getKnownForDepartment() { return knownForDepartment; }
        public void setKnownForDepartment(String knownForDepartment) { this.knownForDepartment = knownForDepartment; }
        public String getOriginalName() { return originalName; }
        public void setOriginalName(String originalName) { this.originalName = originalName; }
        public Double getPopularity() { return popularity; }
        public void setPopularity(Double popularity) { this.popularity = popularity; }
        public Long getCastId() { return castId; }
        public void setCastId(Long castId) { this.castId = castId; }
        public String getCreditId() { return creditId; }
        public void setCreditId(String creditId) { this.creditId = creditId; }
        public Boolean getAdult() { return adult; }
        public void setAdult(Boolean adult) { this.adult = adult; }
        public Integer getGender() { return gender; }
        public void setGender(Integer gender) { this.gender = gender; }
    }

    public static class TmdbCrew {
        private Long id;
        private String name;
        private String job;
        private String department;
        @com.fasterxml.jackson.annotation.JsonProperty("profile_path")
        private String profilePath;
        @com.fasterxml.jackson.annotation.JsonProperty("original_name")
        private String originalName;
        private Double popularity;
        @com.fasterxml.jackson.annotation.JsonProperty("credit_id")
        private String creditId;
        private Boolean adult;
        private Integer gender;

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
        public String getOriginalName() { return originalName; }
        public void setOriginalName(String originalName) { this.originalName = originalName; }
        public Double getPopularity() { return popularity; }
        public void setPopularity(Double popularity) { this.popularity = popularity; }
        public String getCreditId() { return creditId; }
        public void setCreditId(String creditId) { this.creditId = creditId; }
        public Boolean getAdult() { return adult; }
        public void setAdult(Boolean adult) { this.adult = adult; }
        public Integer getGender() { return gender; }
        public void setGender(Integer gender) { this.gender = gender; }
    }
}