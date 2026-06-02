package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class TmdbExternalIds {
    @JsonProperty("imdb_id")
    private String imdbId;
    @JsonProperty("facebook_id")
    private String facebookId;
    @JsonProperty("instagram_id")
    private String instagramId;
    @JsonProperty("twitter_id")
    private String twitterId;
    @JsonProperty("tiktok_id")
    private String tiktokId;
    @JsonProperty("wikidata_id")
    private String wikidataId;
    private Long id;

    public String getImdbId() { return imdbId; }
    public void setImdbId(String imdbId) { this.imdbId = imdbId; }
    public String getFacebookId() { return facebookId; }
    public void setFacebookId(String facebookId) { this.facebookId = facebookId; }
    public String getInstagramId() { return instagramId; }
    public void setInstagramId(String instagramId) { this.instagramId = instagramId; }
    public String getTwitterId() { return twitterId; }
    public void setTwitterId(String twitterId) { this.twitterId = twitterId; }
    public String getTiktokId() { return tiktokId; }
    public void setTiktokId(String tiktokId) { this.tiktokId = tiktokId; }
    public String getWikidataId() { return wikidataId; }
    public void setWikidataId(String wikidataId) { this.wikidataId = wikidataId; }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
}