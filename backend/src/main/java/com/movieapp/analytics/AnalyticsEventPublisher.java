package com.movieapp.analytics;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
public class AnalyticsEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsEventPublisher.class);

    @Async
    @EventListener
    public void handleViewEvent(ViewEvent event) {
        log.debug("Analytics - View: userId={}, mediaType={}, mediaId={}",
                event.getUserId(), event.getMediaType(), event.getMediaId());
    }

    @Async
    @EventListener
    public void handleSearchEvent(SearchEvent event) {
        log.debug("Analytics - Search: userId={}, query={}",
                event.getUserId(), event.getQuery());
    }

    @Async
    @EventListener
    public void handleAuthEvent(AuthEvent event) {
        log.info("Analytics - Auth: userId={}, action={}, success={}",
                event.getUserId(), event.getAction(), event.isSuccess());
    }

    public static class ViewEvent {
        private final Long userId;
        private final String mediaType;
        private final Long mediaId;

        public ViewEvent(Long userId, String mediaType, Long mediaId) {
            this.userId = userId;
            this.mediaType = mediaType;
            this.mediaId = mediaId;
        }

        public Long getUserId() { return userId; }
        public String getMediaType() { return mediaType; }
        public Long getMediaId() { return mediaId; }
    }

    public static class SearchEvent {
        private final Long userId;
        private final String query;

        public SearchEvent(Long userId, String query) {
            this.userId = userId;
            this.query = query;
        }

        public Long getUserId() { return userId; }
        public String getQuery() { return query; }
    }

    public static class AuthEvent {
        private final Long userId;
        private final String action;
        private final boolean success;

        public AuthEvent(Long userId, String action, boolean success) {
            this.userId = userId;
            this.action = action;
            this.success = success;
        }

        public Long getUserId() { return userId; }
        public String getAction() { return action; }
        public boolean isSuccess() { return success; }
    }
}