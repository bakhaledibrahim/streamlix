package com.movieapp.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider tokenProvider;
    private final String accessSecret = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970337336763979244226452948404D635166546A576E5A7234753778214125442A47";
    private final String refreshSecret = "504E635266556A586E3272357538782F413F4428472B4B6250645367566B5970337336763979244226452948404D635166546A576E5A7234753778214125442A47";

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider(accessSecret, 900000, refreshSecret, 2592000000L, 7776000000L);
    }

    @Test
    void shouldGenerateAndValidateAccessToken() {
        String token = tokenProvider.generateAccessToken(1L);
        assertNotNull(token);
        assertTrue(tokenProvider.validateAccessToken(token));
        assertEquals(1L, tokenProvider.getUserIdFromAccessToken(token));
    }

    @Test
    void shouldGenerateAndValidateRefreshToken() {
        String token = tokenProvider.generateRefreshToken(1L, false);
        assertNotNull(token);
        assertTrue(tokenProvider.validateRefreshToken(token));
        assertEquals(1L, tokenProvider.getUserIdFromRefreshToken(token));
    }

    @Test
    void shouldGenerateRememberMeToken() {
        String token = tokenProvider.generateRefreshToken(1L, true);
        assertNotNull(token);
        assertTrue(tokenProvider.validateRefreshToken(token));
    }

    @Test
    void shouldRejectInvalidToken() {
        assertFalse(tokenProvider.validateAccessToken("invalid.token.here"));
        assertFalse(tokenProvider.validateRefreshToken("invalid.token.here"));
    }
}