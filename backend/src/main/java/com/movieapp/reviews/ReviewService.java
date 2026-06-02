package com.movieapp.reviews;

import com.movieapp.entity.Review;
import com.movieapp.entity.User;
import com.movieapp.exception.ResourceNotFoundException;
import com.movieapp.repository.ReviewRepository;
import com.movieapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository, UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Map<String, Object> createReview(Long userId, Map<String, Object> request) {
        User user = findUser(userId);

        Review review = new Review();
        review.setUser(user);
        review.setMediaType((String) request.get("mediaType"));
        review.setMediaId(Long.valueOf(request.get("mediaId").toString()));
        review.setContent((String) request.get("content"));
        review.setRating((Integer) request.get("rating"));
        review.setApproved(false);
        review.setFlagged(false);

        review = reviewRepository.save(review);
        return toMap(review);
    }

    @Transactional
    public Map<String, Object> updateReview(Long reviewId, Long userId, Map<String, Object> request) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", reviewId));

        if (!review.getUser().getId().equals(userId)) {
            throw new RuntimeException("Not authorized to update this review");
        }

        if (request.containsKey("content")) {
            review.setContent((String) request.get("content"));
        }
        if (request.containsKey("rating")) {
            review.setRating((Integer) request.get("rating"));
        }

        review = reviewRepository.save(review);
        return toMap(review);
    }

    @Transactional
    public void deleteReview(Long reviewId, Long userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", reviewId));

        if (!review.getUser().getId().equals(userId)) {
            throw new RuntimeException("Not authorized to delete this review");
        }

        reviewRepository.delete(review);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getUserReviews(Long userId) {
        return reviewRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toMap).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMediaReviews(String mediaType, Long mediaId) {
        return reviewRepository.findByMediaTypeAndMediaIdOrderByCreatedAtDesc(mediaType, mediaId)
                .stream().map(this::toMap).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getPendingReviews() {
        return reviewRepository.findByApprovedFalse()
                .stream().map(this::toMap).collect(Collectors.toList());
    }

    @Transactional
    public void approveReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", reviewId));
        review.setApproved(true);
        reviewRepository.save(review);
    }

    @Transactional
    public void flagReview(Long reviewId, String reason) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", reviewId));
        review.setFlagged(true);
        review.setModerationReason(reason);
        reviewRepository.save(review);
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(id)));
    }

    private Map<String, Object> toMap(Review review) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", review.getId());
        map.put("userId", review.getUser().getId());
        map.put("username", review.getUser().getUsername());
        map.put("mediaType", review.getMediaType());
        map.put("mediaId", review.getMediaId());
        map.put("content", review.getContent());
        map.put("rating", review.getRating());
        map.put("approved", review.isApproved());
        map.put("flagged", review.isFlagged());
        map.put("createdAt", review.getCreatedAt());
        map.put("updatedAt", review.getUpdatedAt());
        return map;
    }
}