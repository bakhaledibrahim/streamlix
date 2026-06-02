package com.movieapp.history;

import com.movieapp.entity.User;
import com.movieapp.entity.ViewingHistory;
import com.movieapp.exception.ResourceNotFoundException;
import com.movieapp.repository.UserRepository;
import com.movieapp.repository.ViewingHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class HistoryService {

    private final ViewingHistoryRepository historyRepository;
    private final UserRepository userRepository;

    public HistoryService(ViewingHistoryRepository historyRepository, UserRepository userRepository) {
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Map<String, Object> addEntry(Long userId, Map<String, Object> request) {
        User user = findUser(userId);

        ViewingHistory entry = new ViewingHistory();
        entry.setUser(user);
        entry.setMediaType((String) request.get("mediaType"));
        entry.setMediaId(request.get("mediaId") != null ? Long.valueOf(request.get("mediaId").toString()) : null);
        entry.setMediaTitle((String) request.get("mediaTitle"));
        entry.setMediaPoster((String) request.get("mediaPoster"));
        entry.setSeasonNumber((Integer) request.get("seasonNumber"));
        entry.setEpisodeNumber((Integer) request.get("episodeNumber"));
        entry.setProgressSeconds(request.get("progressSeconds") != null ? Long.valueOf(request.get("progressSeconds").toString()) : null);
        entry.setDurationSeconds(request.get("durationSeconds") != null ? Long.valueOf(request.get("durationSeconds").toString()) : null);
        entry.setCompleted(Boolean.TRUE.equals(request.get("completed")));

        entry = historyRepository.save(entry);
        return toMap(entry);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getUserHistory(Long userId) {
        return historyRepository.findByUserIdOrderByWatchedAtDesc(userId)
                .stream().map(this::toMap).collect(Collectors.toList());
    }

    @Transactional
    public void clearHistory(Long userId) {
        historyRepository.deleteByUserId(userId);
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(id)));
    }

    private Map<String, Object> toMap(ViewingHistory entry) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", entry.getId());
        map.put("mediaType", entry.getMediaType());
        map.put("mediaId", entry.getMediaId());
        map.put("mediaTitle", entry.getMediaTitle());
        map.put("mediaPoster", entry.getMediaPoster());
        map.put("seasonNumber", entry.getSeasonNumber());
        map.put("episodeNumber", entry.getEpisodeNumber());
        map.put("progressSeconds", entry.getProgressSeconds());
        map.put("durationSeconds", entry.getDurationSeconds());
        map.put("completed", entry.isCompleted());
        map.put("watchedAt", entry.getWatchedAt());
        return map;
    }
}