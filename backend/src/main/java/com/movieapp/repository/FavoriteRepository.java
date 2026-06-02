package com.movieapp.repository;

import com.movieapp.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Favorite> findByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
    boolean existsByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
    void deleteByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
    long countByUserId(Long userId);
}