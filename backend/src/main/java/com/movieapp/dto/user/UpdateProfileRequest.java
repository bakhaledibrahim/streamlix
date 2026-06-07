package com.movieapp.dto.user;

import javax.validation.constraints.Size;

public class UpdateProfileRequest {

    @Size(max = 50)
    private String username;

    @Size(max = 500)
    private String avatar;

    @Size(max = 100)
    private String country;

    @Size(max = 10)
    private String language;

    @Size(max = 20)
    private String theme;

    @Size(max = 500)
    private String bio;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
}
