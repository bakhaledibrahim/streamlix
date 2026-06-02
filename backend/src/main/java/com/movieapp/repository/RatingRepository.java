package com.movieapp.repository;

import com.movieapp.entity.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByUserId(Long userId);
    Optional<Rating> findByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
    boolean existsByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
    void deleteByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
}