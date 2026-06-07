package com.movieapp.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Set;

@RestController
public class ImageProxyController {

    private static final Logger log = LoggerFactory.getLogger(ImageProxyController.class);

    private final String imageBaseUrl;
    private static final Set<String> ALLOWED_SIZES = Set.of(
            "w45", "w92", "w154", "w185", "w300", "w342", "w500", "w780", "w1280",
            "h632", "original"
    );

    public ImageProxyController(@Value("${app.tmdb.image-base-url}") String imageBaseUrl) {
        this.imageBaseUrl = imageBaseUrl;
    }

    @GetMapping("/img/{size}/{fileName}")
    public ResponseEntity<byte[]> proxyImage(@PathVariable String size,
                                             @PathVariable String fileName) {
        if (!ALLOWED_SIZES.contains(size)) {
            return ResponseEntity.badRequest().build();
        }

        String tmdbUrl = imageBaseUrl + "/" + size + "/" + fileName;

        byte[] imageBytes = tryFetchImage(tmdbUrl, size, fileName);
        if (imageBytes == null) {
            return ResponseEntity.notFound().build();
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(detectContentType(fileName));
        headers.setCacheControl("public, max-age=86400");

        return ResponseEntity.ok().headers(headers).body(imageBytes);
    }

    private byte[] tryFetchImage(String tmdbUrl, String size, String fileName) {
        byte[] result = fetchUrl(tmdbUrl);
        if (result != null) return result;

        String encodedPath = URLEncoder.encode("image.tmdb.org/t/p/" + size + "/" + fileName, StandardCharsets.UTF_8);
        String[] fallbacks = {
                "https://images.weserv.nl/?url=" + encodedPath + "&output=jpg",
                "https://wsrv.nl/?url=" + encodedPath + "&output=jpg",
                "http://images.weserv.nl/?url=" + encodedPath + "&output=jpg"
        };
        for (String url : fallbacks) {
            result = fetchUrl(url);
            if (result != null) {
                log.info("Image fetched via {}", url.split("\\?")[0]);
                return result;
            }
        }
        return null;
    }

    private byte[] fetchUrl(String urlStr) {
        try {
            URL url = new URL(urlStr);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("User-Agent", "StreamFlix/1.0");

            int status = conn.getResponseCode();
            if (status != HttpURLConnection.HTTP_OK) {
                log.warn("Image fetch returned {} for {}", status, urlStr);
                conn.disconnect();
                return null;
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            try (InputStream in = conn.getInputStream()) {
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) != -1) {
                    baos.write(buf, 0, n);
                }
            }
            conn.disconnect();
            return baos.toByteArray();
        } catch (Exception e) {
            log.warn("Failed to fetch image from {}: {}", urlStr, e.getMessage());
            return null;
        }
    }

    private MediaType detectContentType(String path) {
        String lower = path.toLowerCase();
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return MediaType.IMAGE_JPEG;
        if (lower.endsWith(".png")) return MediaType.IMAGE_PNG;
        if (lower.endsWith(".webp")) return MediaType.valueOf("image/webp");
        if (lower.endsWith(".gif")) return MediaType.IMAGE_GIF;
        return MediaType.IMAGE_JPEG;
    }
}
