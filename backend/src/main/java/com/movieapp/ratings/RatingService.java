package com.movieapp.ratings;

import com.movieapp.entity.Rating;
import com.movieapp.entity.User;
import com.movieapp.exception.ResourceNotFoundException;
import com.movieapp.repository.RatingRepository;
import com.movieapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class RatingService {

    private final RatingRepository ratingRepository;
    private final UserRepository userRepository;

    public RatingService(RatingRepository ratingRepository, UserRepository userRepository) {
        this.ratingRepository = ratingRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Map<String, Object> addOrUpdateRating(Long userId, Map<String, Object> request) {
        User user = findUser(userId);
        String mediaType = (String) request.get("mediaType");
        Long mediaId = Long.valueOf(request.get("mediaId").toString());
        Integer ratingValue = (Integer) request.get("rating");

        Rating rating = ratingRepository
                .findByUserIdAndMediaTypeAndMediaId(userId, mediaType, mediaId)
                .orElseGet(() -> {
                    Rating newRating = new Rating();
                    newRating.setUser(user);
                    newRating.setMediaType(mediaType);
                    newRating.setMediaId(mediaId);
                    return newRating;
                });

        rating.setRating(ratingValue);
        rating = ratingRepository.save(rating);
        return toMap(rating);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getUserRatings(Long userId) {
        return ratingRepository.findByUserId(userId)
                .stream().map(this::toMap).collect(Collectors.toList());
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(id)));
    }

    private Map<String, Object> toMap(Rating rating) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", rating.getId());
        map.put("mediaType", rating.getMediaType());
        map.put("mediaId", rating.getMediaId());
        map.put("rating", rating.getRating());
        map.put("createdAt", rating.getCreatedAt());
        map.put("updatedAt", rating.getUpdatedAt());
        return map;
    }
}