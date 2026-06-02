package com.movieapp.scheduler;

import com.movieapp.tmdb.service.TmdbService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class CacheWarmingScheduler {

    private static final Logger log = LoggerFactory.getLogger(CacheWarmingScheduler.class);

    private final TmdbService tmdbService;

    public CacheWarmingScheduler(TmdbService tmdbService) {
        this.tmdbService = tmdbService;
    }

    @Scheduled(fixedRate = 300000)
    public void warmTrendingCache() {
        try {
            tmdbService.getTrendingMovies("day");
            tmdbService.getTrendingMovies("week");
            tmdbService.getTrendingTv("day");
            tmdbService.getTrendingTv("week");
            log.debug("Trending cache warmed successfully");
        } catch (Exception e) {
            log.warn("Failed to warm trending cache: {}", e.getMessage());
        }
    }

    @Scheduled(fixedRate = 600000)
    public void warmPopularCache() {
        try {
            tmdbService.getPopularMovies();
            tmdbService.getPopularTv();
            tmdbService.getTopRatedMovies();
            tmdbService.getTopRatedTv();
            log.debug("Popular cache warmed successfully");
        } catch (Exception e) {
            log.warn("Failed to warm popular cache: {}", e.getMessage());
        }
    }

    @Scheduled(cron = "0 0 */2 * * ?")
    public void warmHomeScreenCache() {
        try {
            tmdbService.getHomeScreenData();
            log.debug("Home screen cache warmed successfully");
        } catch (Exception e) {
            log.warn("Failed to warm home screen cache: {}", e.getMessage());
        }
    }
}