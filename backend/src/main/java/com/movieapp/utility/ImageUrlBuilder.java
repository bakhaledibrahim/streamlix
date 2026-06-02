package com.movieapp.utility;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class ImageUrlBuilder {

    private final String imageBaseUrl;

    public ImageUrlBuilder(@Value("${app.tmdb.image-base-url}") String imageBaseUrl) {
        this.imageBaseUrl = imageBaseUrl;
    }

    public String getPosterUrl(String path, String size) {
        if (path == null) return null;
        return imageBaseUrl + "/" + (size != null ? size : "w500") + path;
    }

    public String getBackdropUrl(String path, String size) {
        if (path == null) return null;
        return imageBaseUrl + "/" + (size != null ? size : "w1280") + path;
    }

    public String getProfileUrl(String path, String size) {
        if (path == null) return null;
        return imageBaseUrl + "/" + (size != null ? size : "w185") + path;
    }

    public String getLogoUrl(String path, String size) {
        if (path == null) return null;
        return imageBaseUrl + "/" + (size != null ? size : "w300") + path;
    }

    public String getOriginalUrl(String path) {
        if (path == null) return null;
        return imageBaseUrl + "/original" + path;
    }
}