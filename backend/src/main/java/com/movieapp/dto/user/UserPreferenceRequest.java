package com.movieapp.dto.user;

import javax.validation.constraints.NotBlank;

public class UserPreferenceRequest {

    @NotBlank
    private String preferences;

    public String getPreferences() { return preferences; }
    public void setPreferences(String preferences) { this.preferences = preferences; }
}
