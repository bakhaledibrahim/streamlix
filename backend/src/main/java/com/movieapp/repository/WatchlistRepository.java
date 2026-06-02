package com.movieapp.repository;

import com.movieapp.entity.WatchlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WatchlistRepository extends JpaRepository<WatchlistItem, Long> {
    List<WatchlistItem> findByUserIdOrderByAddedAtDesc(Long userId);
    Optional<WatchlistItem> findByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
    boolean existsByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
    void deleteByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
    long countByUserId(Long userId);
}