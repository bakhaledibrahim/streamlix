package com.movieapp.repository;

import com.movieapp.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Review> findByMediaTypeAndMediaIdOrderByCreatedAtDesc(String mediaType, Long mediaId);
    List<Review> findByApprovedFalse();
    List<Review> findByFlaggedTrue();
    void deleteByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
}