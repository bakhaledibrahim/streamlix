package com.movieapp.dto.user;

import javax.validation.constraints.Size;

public class UpdateProfileRequest {

    @Size(max = 500)
    private String avatar;

    @Size(max = 100)
    private String country;

    @Size(max = 10)
    private String language;

    @Size(max = 20)
    private String theme;

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
}