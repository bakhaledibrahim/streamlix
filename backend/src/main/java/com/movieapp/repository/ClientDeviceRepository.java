package com.movieapp.repository;

import com.movieapp.entity.ClientDevice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ClientDeviceRepository extends JpaRepository<ClientDevice, Long> {

    List<ClientDevice> findByUserIdOrderByLastActiveDesc(Long userId);

    Optional<ClientDevice> findByIdAndUserId(Long id, Long userId);

    @Modifying
    @Query("UPDATE ClientDevice d SET d.lastActive = :now WHERE d.id = :id")
    void updateLastActive(@Param("id") Long id, @Param("now") LocalDateTime now);

    long countByUserId(Long userId);
}
