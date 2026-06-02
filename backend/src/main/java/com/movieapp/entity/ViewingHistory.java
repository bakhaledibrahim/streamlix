package com.movieapp.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "viewing_history")
public class ViewingHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "media_type", nullable = false, length = 10)
    private String mediaType;

    @Column(name = "media_id", nullable = false)
    private Long mediaId;

    @Column(name = "media_title", length = 500)
    private String mediaTitle;

    @Column(name = "media_poster", length = 500)
    private String mediaPoster;

    @Column(name = "season_number")
    private Integer seasonNumber;

    @Column(name = "episode_number")
    private Integer episodeNumber;

    @Column(name = "progress_seconds")
    private Long progressSeconds;

    @Column(name = "duration_seconds")
    private Long durationSeconds;

    @Column(name = "completed", nullable = false)
    private boolean completed;

    @Column(name = "watched_at", nullable = false)
    private LocalDateTime watchedAt;

    @PrePersist
    protected void onCreate() {
        watchedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getMediaType() { return mediaType; }
    public void setMediaType(String mediaType) { this.mediaType = mediaType; }
    public Long getMediaId() { return mediaId; }
    public void setMediaId(Long mediaId) { this.mediaId = mediaId; }
    public String getMediaTitle() { return mediaTitle; }
    public void setMediaTitle(String mediaTitle) { this.mediaTitle = mediaTitle; }
    public String getMediaPoster() { return mediaPoster; }
    public void setMediaPoster(String mediaPoster) { this.mediaPoster = mediaPoster; }
    public Integer getSeasonNumber() { return seasonNumber; }
    public void setSeasonNumber(Integer seasonNumber) { this.seasonNumber = seasonNumber; }
    public Integer getEpisodeNumber() { return episodeNumber; }
    public void setEpisodeNumber(Integer episodeNumber) { this.episodeNumber = episodeNumber; }
    public Long getProgressSeconds() { return progressSeconds; }
    public void setProgressSeconds(Long progressSeconds) { this.progressSeconds = progressSeconds; }
    public Long getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(Long durationSeconds) { this.durationSeconds = durationSeconds; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public LocalDateTime getWatchedAt() { return watchedAt; }
}