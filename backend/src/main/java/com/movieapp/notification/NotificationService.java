package com.movieapp.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    public void sendEmailNotification(String to, String subject, String body) {
        log.info("Email notification to: {}, subject: {}", to, subject);
    }

    public void sendPushNotification(Long userId, String title, String body) {
        log.info("Push notification to user {}: {} - {}", userId, title, body);
    }

    public void sendInAppNotification(Long userId, String message) {
        log.info("In-app notification to user {}: {}", userId, message);
    }
}