package com.movieapp.tmdb.client;

import com.movieapp.exception.TmdbApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Component
public class TmdbClient {

    private static final Logger log = LoggerFactory.getLogger(TmdbClient.class);

    private final RestTemplate restTemplate;
    private final String baseUrl;
    private final String apiKey;

    public TmdbClient(RestTemplate restTemplate,
                      @Value("${app.tmdb.base-url}") String baseUrl,
                      @Value("${app.tmdb.api-key}") String apiKey) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl;
        this.apiKey = apiKey;
    }

    public String get(String path, Map<String, String> queryParams) {
        String url = buildUrl(path, queryParams);
        return executeRequest(url);
    }

    public String get(String path) {
        return get(path, null);
    }

    private String buildUrl(String path, Map<String, String> queryParams) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(baseUrl + path)
                .queryParam("api_key", apiKey);
        if (queryParams != null) {
            queryParams.forEach(builder::queryParam);
        }
        return builder.toUriString();
    }

    private String executeRequest(String url) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Accept", "application/json");

            HttpEntity<String> entity = new HttpEntity<>(headers);
            log.debug("TMDb Request: GET {}", url);

            ResponseEntity<String> response = restTemplate.exchange(
                    url, HttpMethod.GET, entity, String.class);

            log.debug("TMDb Response: {} for URL: {}", response.getStatusCode(), url);
            return response.getBody();
        } catch (Exception e) {
            log.error("TMDb API call failed for URL: {}", url, e);
            throw new TmdbApiException("Failed to fetch from TMDb: " + e.getMessage(), e);
        }
    }
}