package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.SecurityLog;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;


public interface SecurityLogRepository extends JpaRepository<SecurityLog, Integer> {
    List<SecurityLog> findAllByOrderByTimestampDesc();
}
