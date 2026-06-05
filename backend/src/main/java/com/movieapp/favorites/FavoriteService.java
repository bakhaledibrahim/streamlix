package com.movieapp.favorites;

import com.movieapp.entity.Favorite;
import com.movieapp.entity.User;
import com.movieapp.exception.DuplicateResourceException;
import com.movieapp.exception.ResourceNotFoundException;
import com.movieapp.repository.FavoriteRepository;
import com.movieapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;

    public FavoriteService(FavoriteRepository favoriteRepository, UserRepository userRepository) {
        this.favoriteRepository = favoriteRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Map<String, Object> addFavorite(Long userId, String mediaType, Long mediaId, String mediaTitle, String mediaPoster) {
        User user = findUser(userId);

        if (favoriteRepository.existsByUserIdAndMediaTypeAndMediaId(userId, mediaType, mediaId)) {
            throw new DuplicateResourceException("Already in favorites");
        }

        Favorite favorite = new Favorite();
        favorite.setUser(user);
        favorite.setMediaType(mediaType);
        favorite.setMediaId(mediaId);
        favorite.setMediaTitle(mediaTitle);
        favorite.setMediaPoster(mediaPoster);
        favorite = favoriteRepository.save(favorite);

        return toMap(favorite);
    }

    @Transactional
    public void removeFavorite(Long userId, String mediaType, Long mediaId) {
        Favorite favorite = favoriteRepository
                .findByUserIdAndMediaTypeAndMediaId(userId, mediaType, mediaId)
                .orElseThrow(() -> new ResourceNotFoundException("Favorite not found"));
        favoriteRepository.delete(favorite);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getUserFavorites(Long userId) {
        return favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toMap).collect(Collectors.toList());
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(id)));
    }

    private Map<String, Object> toMap(Favorite favorite) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", favorite.getId());
        map.put("mediaType", favorite.getMediaType());
        map.put("mediaId", favorite.getMediaId());
        map.put("mediaTitle", favorite.getMediaTitle());
        map.put("mediaPoster", favorite.getMediaPoster());
        map.put("createdAt", favorite.getCreatedAt());
        return map;
    }
}