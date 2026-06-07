package com.movieapp.dto.user;

public class UserPreferenceResponse {

    private Long id;
    private String preferences;

    public UserPreferenceResponse() {}

    public UserPreferenceResponse(Long id, String preferences) {
        this.id = id;
        this.preferences = preferences;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPreferences() { return preferences; }
    public void setPreferences(String preferences) { this.preferences = preferences; }
}
