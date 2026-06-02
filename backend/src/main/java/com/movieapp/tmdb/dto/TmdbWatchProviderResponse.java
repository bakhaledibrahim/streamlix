package com.movieapp.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Map;
import java.util.List;

public class TmdbWatchProviderResponse {
    private Map<String, TmdbCountryProvider> results;

    public Map<String, TmdbCountryProvider> getResults() { return results; }
    public void setResults(Map<String, TmdbCountryProvider> results) { this.results = results; }

    public static class TmdbCountryProvider {
        private String link;
        private List<TmdbProvider> flatrate;
        private List<TmdbProvider> rent;
        private List<TmdbProvider> buy;
        private List<TmdbProvider> ads;
        private List<TmdbProvider> free;

        public String getLink() { return link; }
        public void setLink(String link) { this.link = link; }
        public List<TmdbProvider> getFlatrate() { return flatrate; }
        public void setFlatrate(List<TmdbProvider> flatrate) { this.flatrate = flatrate; }
        public List<TmdbProvider> getRent() { return rent; }
        public void setRent(List<TmdbProvider> rent) { this.rent = rent; }
        public List<TmdbProvider> getBuy() { return buy; }
        public void setBuy(List<TmdbProvider> buy) { this.buy = buy; }
        public List<TmdbProvider> getAds() { return ads; }
        public void setAds(List<TmdbProvider> ads) { this.ads = ads; }
        public List<TmdbProvider> getFree() { return free; }
        public void setFree(List<TmdbProvider> free) { this.free = free; }
    }

    public static class TmdbProvider {
        @JsonProperty("display_priority")
        private int displayPriority;
        @JsonProperty("logo_path")
        private String logoPath;
        @JsonProperty("provider_id")
        private int providerId;
        @JsonProperty("provider_name")
        private String providerName;

        public int getDisplayPriority() { return displayPriority; }
        public void setDisplayPriority(int displayPriority) { this.displayPriority = displayPriority; }
        public String getLogoPath() { return logoPath; }
        public void setLogoPath(String logoPath) { this.logoPath = logoPath; }
        public int getProviderId() { return providerId; }
        public void setProviderId(int providerId) { this.providerId = providerId; }
        public String getProviderName() { return providerName; }
        public void setProviderName(String providerName) { this.providerName = providerName; }
    }
}