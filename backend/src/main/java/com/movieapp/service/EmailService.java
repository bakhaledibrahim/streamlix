package com.movieapp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String fromAddress;

    public EmailService(JavaMailSender mailSender,
                        @Value("${spring.mail.username:}") String fromAddress) {
        this.mailSender = mailSender;
        this.fromAddress = fromAddress;
    }

    public void sendVerificationEmail(String to, String token) {
        String subject = "StreamFlix - Verify your email";
        String url = "http://localhost:3000/auth/verify?token=" + token;
        String text = "Welcome to StreamFlix!\n\n"
                + "Please verify your email by clicking the link below:\n" + url + "\n\n"
                + "This link expires in 24 hours.\n\n"
                + "If you didn't create an account, please ignore this email.";

        send(to, subject, text);
    }

    public void sendPasswordResetEmail(String to, String token) {
        String subject = "StreamFlix - Password Reset";
        String url = "http://localhost:3000/auth/reset-password?token=" + token;
        String text = "You requested a password reset for your StreamFlix account.\n\n"
                + "Click the link below to reset your password:\n" + url + "\n\n"
                + "This link expires in 24 hours.\n\n"
                + "If you didn't request this, please ignore this email.";

        send(to, subject, text);
    }

    private void send(String to, String subject, String text) {
        if (mailSender == null || fromAddress == null || fromAddress.isBlank()) {
            log.warn("Mail not configured. Would send to '{}' subject '{}'", to, subject);
            return;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromAddress);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(text);
            mailSender.send(msg);
            log.info("Email sent to {}: {}", to, subject);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}