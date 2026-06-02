package com.movieapp.repository;

import com.movieapp.entity.ViewingHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ViewingHistoryRepository extends JpaRepository<ViewingHistory, Long> {
    List<ViewingHistory> findByUserIdOrderByWatchedAtDesc(Long userId);
    Optional<ViewingHistory> findByUserIdAndMediaTypeAndMediaId(Long userId, String mediaType, Long mediaId);
    void deleteByUserId(Long userId);
    long countByUserId(Long userId);
    List<ViewingHistory> findByUserIdAndCompletedTrueOrderByWatchedAtDesc(Long userId);
    List<ViewingHistory> findByUserIdAndCompletedFalseOrderByWatchedAtDesc(Long userId);
}