package com.movieapp.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtTokenProvider {

    private static final Logger log = LoggerFactory.getLogger(JwtTokenProvider.class);

    private final SecretKey accessTokenSecret;
    private final long accessTokenExpiration;
    private final SecretKey refreshTokenSecret;
    private final long refreshTokenExpiration;
    private final long rememberMeExpiration;

    public JwtTokenProvider(
            @Value("${app.jwt.access-token.secret}") String accessTokenSecret,
            @Value("${app.jwt.access-token.expiration}") long accessTokenExpiration,
            @Value("${app.jwt.refresh-token.secret}") String refreshTokenSecret,
            @Value("${app.jwt.refresh-token.expiration}") long refreshTokenExpiration,
            @Value("${app.jwt.remember-me.expiration}") long rememberMeExpiration) {
        this.accessTokenSecret = Keys.hmacShaKeyFor(Decoders.BASE64.decode(accessTokenSecret));
        this.accessTokenExpiration = accessTokenExpiration;
        this.refreshTokenSecret = Keys.hmacShaKeyFor(Decoders.BASE64.decode(refreshTokenSecret));
        this.refreshTokenExpiration = refreshTokenExpiration;
        this.rememberMeExpiration = rememberMeExpiration;
    }

    public String generateAccessToken(Long userId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + accessTokenExpiration);
        return Jwts.builder()
                .subject(userId.toString())
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(accessTokenSecret)
                .compact();
    }

    public String generateRefreshToken(Long userId, boolean rememberMe) {
        Date now = new Date();
        long expiration = rememberMe ? rememberMeExpiration : refreshTokenExpiration;
        Date expiryDate = new Date(now.getTime() + expiration);
        return Jwts.builder()
                .subject(userId.toString())
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(refreshTokenSecret)
                .compact();
    }

    public Long getUserIdFromAccessToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(accessTokenSecret)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return Long.parseLong(claims.getSubject());
    }

    public Long getUserIdFromRefreshToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(refreshTokenSecret)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return Long.parseLong(claims.getSubject());
    }

    public boolean validateAccessToken(String token) {
        try {
            Jwts.parser().verifyWith(accessTokenSecret).build().parseSignedClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            log.error("Invalid access token: {}", e.getMessage());
            return false;
        }
    }

    public boolean validateRefreshToken(String token) {
        try {
            Jwts.parser().verifyWith(refreshTokenSecret).build().parseSignedClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            log.error("Invalid refresh token: {}", e.getMessage());
            return false;
        }
    }
}