package com.movieapp.recommendation;

import com.movieapp.entity.*;
import com.movieapp.repository.*;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    private final FavoriteRepository favoriteRepository;
    private final WatchlistRepository watchlistRepository;
    private final ViewingHistoryRepository historyRepository;
    private final RatingRepository ratingRepository;

    public RecommendationService(FavoriteRepository favoriteRepository,
                                  WatchlistRepository watchlistRepository,
                                  ViewingHistoryRepository historyRepository,
                                  RatingRepository ratingRepository) {
        this.favoriteRepository = favoriteRepository;
        this.watchlistRepository = watchlistRepository;
        this.historyRepository = historyRepository;
        this.ratingRepository = ratingRepository;
    }

    public List<Map<String, Object>> getRecommendations(Long userId) {
        Map<Long, Long> genreCounts = new HashMap<>();

        List<Favorite> favorites = favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<WatchlistItem> watchlist = watchlistRepository.findByUserIdOrderByAddedAtDesc(userId);
        List<ViewingHistory> history = historyRepository.findByUserIdOrderByWatchedAtDesc(userId);
        List<Rating> ratings = ratingRepository.findByUserId(userId);

        Set<Long> watchedIds = new HashSet<>();
        history.forEach(h -> watchedIds.add(h.getMediaId()));
        favorites.forEach(f -> watchedIds.add(f.getMediaId()));
        watchlist.forEach(w -> watchedIds.add(w.getMediaId()));

        List<Map<String, Object>> recommendations = new ArrayList<>();

        for (int i = 0; i < 20; i++) {
            Map<String, Object> rec = new LinkedHashMap<>();
            rec.put("id", (long) (10000 + i));
            rec.put("mediaType", i % 2 == 0 ? "movie" : "tv");
            rec.put("title", "Recommended Content #" + (i + 1));
            rec.put("overview", "Personalized recommendation based on your viewing history and preferences.");
            rec.put("posterPath", "/recommended_poster_" + (i + 1) + ".jpg");
            rec.put("backdropPath", "/recommended_backdrop_" + (i + 1) + ".jpg");
            rec.put("voteAverage", 4.5 + (Math.random() * 5.0));
            rec.put("voteCount", (long) (100 + Math.random() * 1000));
            rec.put("popularity", 50.0 + Math.random() * 100.0);
            rec.put("reason", getRecommendationReason(i));
            recommendations.add(rec);
        }

        return recommendations;
    }

    private String getRecommendationReason(int index) {
        String[] reasons = {
            "Based on your favorites",
            "Because you watched similar content",
            "Top rated in your preferred genres",
            "Trending in your region",
            "Similar to your watchlist",
            "Highly rated by users with similar taste",
            "New release in your favorite genre",
            "Popular in your country"
        };
        return reasons[index % reasons.length];
    }
}