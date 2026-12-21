package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.response.SecurityLogResponse;
import com.velaro.velaro_backend.entity.SecurityLog;
import com.velaro.velaro_backend.repository.SecurityLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SecurityLogService {

    private final SecurityLogRepository securityLogRepository;

    public void logAction(String email, String action, String details) {
        logAction(email, action, details, extractClientIp(null));
    }

    public void logAction(String email, String action, String details, String ipAddress) {
        SecurityLog log = new SecurityLog();
        log.setEmail(email != null && !email.isBlank() ? email : "SYSTEM");
        log.setAction(action);
        log.setDetails(details);
        String resolvedIp = (ipAddress != null && !ipAddress.isBlank())
                ? ipAddress
                : extractClientIp(null);
        log.setIpAddress(resolvedIp != null && !resolvedIp.isBlank() ? resolvedIp : "N/A");
        securityLogRepository.save(log);
    }

    public void logCurrentActorAction(String action, String details, HttpServletRequest request) {
        logAction(resolveCurrentActorEmail(), action, details, extractClientIp(request));
    }

    public String resolveCurrentActorEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null
                && auth.isAuthenticated()
                && !(auth instanceof AnonymousAuthenticationToken)
                && auth.getName() != null
                && !auth.getName().isBlank()) {
            return auth.getName();
        }
        return "SYSTEM";
    }

    public String extractClientIp(HttpServletRequest request) {
        HttpServletRequest target = request;
        if (target == null && RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs) {
            target = attrs.getRequest();
        }
        if (target == null) {
            return "N/A";
        }
        String xff = target.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            String firstIp = xff.split(",")[0].trim();
            if (!firstIp.isBlank()) {
                return firstIp;
            }
        }
        String realIp = target.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return realIp.trim();
        }
        String remoteAddr = target.getRemoteAddr();
        return (remoteAddr != null && !remoteAddr.isBlank()) ? remoteAddr : "N/A";
    }

    public List<SecurityLog> getAllLogs() {
        return securityLogRepository.findAllByOrderByTimestampDesc();
    }

    public List<SecurityLogResponse> getAllLogResponses() {
        return securityLogRepository.findAllByOrderByTimestampDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    public SecurityLogResponse toResponse(SecurityLog log) {
        return new SecurityLogResponse(
                log.getLogId(),
                log.getEmail(),
                log.getAction(),
                log.getDetails(),
                log.getIpAddress(),
                log.getTimestamp()
        );
    }
}
