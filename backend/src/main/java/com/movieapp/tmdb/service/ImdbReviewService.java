package com.movieapp.tmdb.service;

import com.movieapp.exception.TmdbApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ImdbReviewService {

    private static final Logger log = LoggerFactory.getLogger(ImdbReviewService.class);
    private static final String IMDB_REVIEWS_URL = "https://www.imdb.com/title/%s/reviews/_ajax";
    private static final String IMDB_URL = "https://www.imdb.com";
    private static final List<String> DATE_FORMATS = Arrays.asList(
            "dd MMMM yyyy", "d MMMM yyyy", "MMMM d, yyyy", "MMMM dd, yyyy"
    );

    private static final Pattern ITEM_PATTERN = Pattern.compile(
            "<div\\s+class=\"lister-item[^\"]*\"[^>]*data-review-id=\"([^\"]*)\"[^>]*>(.*?)</div>\\s*</div>\\s*<!--\\s*END\\s*.*?\\s*-->",
            Pattern.DOTALL
    );
    private static final Pattern AUTHOR_PATTERN = Pattern.compile(
            "class=\"display-name-link\"[^>]*>(?:<a[^>]*>)?\\s*(?:<span[^>]*>)?([^<]+)"
    );
    private static final Pattern DATE_PATTERN = Pattern.compile(
            "class=\"review-date\">([^<]+)"
    );
    private static final Pattern CONTENT_PATTERN = Pattern.compile(
            "class=\"text show-more__control\">([\\s\\S]*?)</div>"
    );
    private static final Pattern RATING_PATTERN = Pattern.compile(
            "class=\"ipl-rating-star__rating\">(\\d+)"
    );
    private static final Pattern TITLE_PATTERN = Pattern.compile(
            "class=\"title\"[^>]*>([^<]+)"
    );
    private static final Pattern HELPFUL_PATTERN = Pattern.compile(
            "class=\"interesting-count-text\">([^<]+)"
    );
    private static final Pattern REVIEW_LINK_PATTERN = Pattern.compile(
            "href=\"(/review/[^\"]+)\""
    );

    private final RestTemplate restTemplate;
    private final TmdbService tmdbService;

    public ImdbReviewService(RestTemplate restTemplate, TmdbService tmdbService) {
        this.restTemplate = restTemplate;
        this.tmdbService = tmdbService;
    }

    public Map<String, Object> getMovieReviews(Long tmdbId) {
        try {
            String imdbId = getImdbIdForMovie(tmdbId);
            return fetchImdbReviews(imdbId);
        } catch (Exception e) {
            log.warn("Failed to get IMDB reviews for movie {}: {}", tmdbId, e.getMessage());
            Map<String, Object> result = new HashMap<>();
            result.put("results", Collections.emptyList());
            result.put("error", e.getMessage());
            return result;
        }
    }

    public Map<String, Object> getTvReviews(Long tmdbId) {
        try {
            String imdbId = getImdbIdForTv(tmdbId);
            return fetchImdbReviews(imdbId);
        } catch (Exception e) {
            log.warn("Failed to get IMDB reviews for TV {}: {}", tmdbId, e.getMessage());
            Map<String, Object> result = new HashMap<>();
            result.put("results", Collections.emptyList());
            result.put("error", e.getMessage());
            return result;
        }
    }

    private String getImdbIdForMovie(Long tmdbId) {
        try {
            Map<String, Object> externalIds = tmdbService.getMovieExternalIds(tmdbId);
            String imdbId = (String) externalIds.get("imdb_id");
            if (imdbId == null || imdbId.isEmpty()) {
                throw new TmdbApiException("No IMDB ID found for movie " + tmdbId, 404);
            }
            return imdbId;
        } catch (Exception e) {
            log.error("Failed to get IMDB ID for movie {}: {}", tmdbId, e.getMessage());
            throw new TmdbApiException("Could not retrieve IMDB ID: " + e.getMessage(), 500);
        }
    }

    private String getImdbIdForTv(Long tmdbId) {
        try {
            Map<String, Object> externalIds = tmdbService.getTvExternalIds(tmdbId);
            String imdbId = (String) externalIds.get("imdb_id");
            if (imdbId == null || imdbId.isEmpty()) {
                throw new TmdbApiException("No IMDB ID found for TV show " + tmdbId, 404);
            }
            return imdbId;
        } catch (Exception e) {
            log.error("Failed to get IMDB ID for TV {}: {}", tmdbId, e.getMessage());
            throw new TmdbApiException("Could not retrieve IMDB ID: " + e.getMessage(), 500);
        }
    }

    private Map<String, Object> fetchImdbReviews(String imdbId) {
        String url = String.format(IMDB_REVIEWS_URL, imdbId);
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> reviewsList = new ArrayList<>();

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set(HttpHeaders.USER_AGENT, "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
            headers.set(HttpHeaders.ACCEPT, "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8");
            headers.set(HttpHeaders.ACCEPT_LANGUAGE, "en-US,en;q=0.5");
            headers.set("Referer", IMDB_URL);
            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, entity, String.class);
            String html = response.getBody();
            if (html == null || html.isEmpty()) {
                result.put("results", reviewsList);
                return result;
            }

            int pos = 0;
            while (true) {
                int startIdx = html.indexOf("<div class=\"lister-item", pos);
                if (startIdx == -1) break;
                int endIdx = html.indexOf("<!-- END ", startIdx);
                if (endIdx == -1) {
                    endIdx = html.indexOf("</div>", startIdx + 200);
                    if (endIdx == -1) break;
                    endIdx += 6;
                } else {
                    int innerEnd = html.indexOf("</div>", endIdx);
                    if (innerEnd != -1 && innerEnd - endIdx < 100) endIdx = innerEnd + 6;
                }

                String itemHtml = html.substring(startIdx, endIdx);
                pos = endIdx;

                Map<String, Object> review = parseReviewItem(itemHtml);
                if (review != null) {
                    reviewsList.add(review);
                }
            }

            result.put("results", reviewsList);
            result.put("totalResults", reviewsList.size());
            result.put("imdbId", imdbId);
            result.put("imdbUrl", "https://www.imdb.com/title/" + imdbId + "/reviews");

        } catch (Exception e) {
            log.warn("Failed to fetch IMDB reviews for {}: {}", imdbId, e.getMessage());
            result.put("results", reviewsList);
            result.put("error", e.getMessage());
        }

        return result;
    }

    private Map<String, Object> parseReviewItem(String html) {
        Map<String, Object> review = new HashMap<>();

        String author = extractByPattern(html, AUTHOR_PATTERN);
        review.put("author", author.isEmpty() ? "Anonymous" : author);

        String dateText = extractByPattern(html, DATE_PATTERN);
        review.put("created_at", parseImdbDate(dateText));

        String content = extractByPattern(html, CONTENT_PATTERN);
        review.put("content", cleanHtmlEntities(content));

        String ratingText = extractByPattern(html, RATING_PATTERN);
        try {
            review.put("rating", ratingText.isEmpty() ? 0 : Integer.parseInt(ratingText));
        } catch (NumberFormatException e) {
            review.put("rating", 0);
        }

        String title = extractByPattern(html, TITLE_PATTERN);
        review.put("title", title);

        String helpfulText = extractByPattern(html, HELPFUL_PATTERN);
        review.put("helpful_text", helpfulText);

        String reviewUrl = extractByPattern(html, REVIEW_LINK_PATTERN);
        if (!reviewUrl.isEmpty()) {
            review.put("url", IMDB_URL + reviewUrl);
        }

        String reviewId = extractByPattern(html, Pattern.compile("data-review-id=\"([^\"]*)\""));
        if (reviewId.isEmpty()) {
            reviewId = "imdb_" + UUID.randomUUID().toString().substring(0, 8);
        }
        review.put("id", reviewId);

        return review;
    }

    private String extractByPattern(String html, Pattern pattern) {
        Matcher m = pattern.matcher(html);
        return m.find() ? m.group(1).trim() : "";
    }

    private String cleanHtmlEntities(String text) {
        if (text == null || text.isEmpty()) return "";
        return text
                .replace("&amp;", "&")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replace("&quot;", "\"")
                .replace("&#39;", "'")
                .replace("&#x27;", "'")
                .replace("&nbsp;", " ")
                .replace("<br>", "\n")
                .replace("<br/>", "\n")
                .replace("<br />", "\n")
                .replaceAll("<[^>]+>", "");
    }

    private String parseImdbDate(String dateText) {
        if (dateText == null || dateText.isEmpty()) return "";
        for (String format : DATE_FORMATS) {
            try {
                return LocalDate.parse(dateText, DateTimeFormatter.ofPattern(format)).toString();
            } catch (DateTimeParseException ignored) {}
        }
        return dateText;
    }
}
