package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.entity.SecurityLog;
import com.velaro.velaro_backend.repository.SecurityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SecurityLogService {

    private final SecurityLogRepository securityLogRepository;

    public void logAction(String email, String action, String details) {
        SecurityLog log = new SecurityLog();
        log.setEmail(email);
        log.setAction(action);
        log.setDetails(details);
        // ipAddress is default to N/A in entity
        
        securityLogRepository.save(log);
    }

    public List<SecurityLog> getAllLogs() {
        return securityLogRepository.findAllByOrderByTimestampDesc();
    }
}
