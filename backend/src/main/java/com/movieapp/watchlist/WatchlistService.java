package com.movieapp.watchlist;

import com.movieapp.entity.User;
import com.movieapp.entity.WatchlistItem;
import com.movieapp.exception.DuplicateResourceException;
import com.movieapp.exception.ResourceNotFoundException;
import com.movieapp.repository.UserRepository;
import com.movieapp.repository.WatchlistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class WatchlistService {

    private final WatchlistRepository watchlistRepository;
    private final UserRepository userRepository;

    public WatchlistService(WatchlistRepository watchlistRepository, UserRepository userRepository) {
        this.watchlistRepository = watchlistRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Map<String, Object> addToWatchlist(Long userId, String mediaType, Long mediaId, String mediaTitle, String mediaPoster) {
        User user = findUser(userId);

        if (watchlistRepository.existsByUserIdAndMediaTypeAndMediaId(userId, mediaType, mediaId)) {
            throw new DuplicateResourceException("Already in watchlist");
        }

        WatchlistItem item = new WatchlistItem();
        item.setUser(user);
        item.setMediaType(mediaType);
        item.setMediaId(mediaId);
        item.setMediaTitle(mediaTitle);
        item.setMediaPoster(mediaPoster);
        item = watchlistRepository.save(item);

        return toMap(item);
    }

    @Transactional
    public void removeFromWatchlist(Long userId, String mediaType, Long mediaId) {
        WatchlistItem item = watchlistRepository
                .findByUserIdAndMediaTypeAndMediaId(userId, mediaType, mediaId)
                .orElseThrow(() -> new ResourceNotFoundException("Watchlist item not found"));
        watchlistRepository.delete(item);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getUserWatchlist(Long userId) {
        return watchlistRepository.findByUserIdOrderByAddedAtDesc(userId)
                .stream().map(this::toMap).collect(Collectors.toList());
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(id)));
    }

    private Map<String, Object> toMap(WatchlistItem item) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", item.getId());
        map.put("mediaType", item.getMediaType());
        map.put("mediaId", item.getMediaId());
        map.put("mediaTitle", item.getMediaTitle());
        map.put("mediaPoster", item.getMediaPoster());
        map.put("addedAt", item.getAddedAt());
        return map;
    }
}