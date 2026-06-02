package com.movieapp.validation;

import com.movieapp.exception.RateLimitExceededException;
import com.google.common.cache.Cache;
import com.google.common.cache.CacheBuilder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class RateLimitingInterceptor implements HandlerInterceptor {

    private static final Logger log = LoggerFactory.getLogger(RateLimitingInterceptor.class);

    private final boolean enabled;
    private final int defaultLimit;
    private final int defaultDuration;
    private final int authLimit;
    private final int authDuration;

    private final Cache<String, AtomicInteger> requestCounts;

    public RateLimitingInterceptor(
            @Value("${app.rate-limiting.enabled:true}") boolean enabled,
            @Value("${app.rate-limiting.default-limit:100}") int defaultLimit,
            @Value("${app.rate-limiting.default-duration:60}") int defaultDuration,
            @Value("${app.rate-limiting.auth-endpoints-limit:5}") int authLimit,
            @Value("${app.rate-limiting.auth-endpoints-duration:60}") int authDuration) {
        this.enabled = enabled;
        this.defaultLimit = defaultLimit;
        this.defaultDuration = defaultDuration;
        this.authLimit = authLimit;
        this.authDuration = authDuration;
        this.requestCounts = CacheBuilder.newBuilder()
                .expireAfterWrite(defaultDuration, TimeUnit.SECONDS)
                .build();
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response,
                             Object handler) {
        if (!enabled) return true;

        String clientIp = getClientIp(request);
        String path = request.getRequestURI();

        boolean isAuthEndpoint = path.contains("/auth/");
        int limit = isAuthEndpoint ? authLimit : defaultLimit;

        AtomicInteger counter = requestCounts.getIfPresent(clientIp);
        if (counter == null) {
            counter = new AtomicInteger(0);
            requestCounts.put(clientIp, counter);
        }

        int requests = counter.incrementAndGet();
        if (requests > limit) {
            log.warn("Rate limit exceeded for IP: {} on path: {}", clientIp, path);
            throw new RateLimitExceededException("Too many requests");
        }

        return true;
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}