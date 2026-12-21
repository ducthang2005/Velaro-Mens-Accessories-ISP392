package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.SecurityLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;


public interface SecurityLogRepository extends JpaRepository<SecurityLog, Integer> {
    List<SecurityLog> findAllByOrderByTimestampDesc();

    List<SecurityLog> findTop5ByOrderByTimestampDesc();

    long countByActionAndTimestampAfter(String action, LocalDateTime after);

    @Query("""
            SELECT s.ipAddress, COUNT(s)
            FROM SecurityLog s
            WHERE s.action = 'LOGIN_FAILED'
              AND s.timestamp >= :after
              AND s.ipAddress IS NOT NULL
              AND s.ipAddress <> 'N/A'
            GROUP BY s.ipAddress
            ORDER BY COUNT(s) DESC
            """)
    List<Object[]> findTopFailedIpsSince(@Param("after") LocalDateTime after, Pageable pageable);
}
