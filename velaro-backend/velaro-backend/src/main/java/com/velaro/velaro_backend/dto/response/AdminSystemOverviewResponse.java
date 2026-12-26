package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminSystemOverviewResponse {

    private List<ServiceStatusItem> services;
    private JvmRuntimeInfo jvm;
    private AccountSummary accounts;
    private SecuritySummary security;
    private EmailQueueSummary emailQueue;
    private List<SecurityLogResponse> recentLogs;
    private long runtimeErrors24h;
    private List<SystemAlertItem> alerts;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ServiceStatusItem {
        private String key;
        private String name;
        private String status; // "UP" | "DEGRADED" | "DISABLED"
        private String detail;
        private Long latencyMs;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JvmRuntimeInfo {
        private long uptimeSeconds;
        private long usedMemoryMb;
        private long maxMemoryMb;
        private int availableProcessors;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AccountSummary {
        private long total;
        private long admins;
        private long managers;
        private long staffs;
        private long customers;
        private long active;
        private long inactive;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SecuritySummary {
        private long failedLoginsLast24h;
        private long successLoginsLast24h;
        private long blockedLoginsLast24h;
        private List<SuspiciousIpItem> topFailedIps;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SystemAlertItem {
        private String level; // "CRITICAL" | "WARNING"
        private String code;
        private String title;
        private String message;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SuspiciousIpItem {
        private String ipAddress;
        private long failedCount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmailQueueSummary {
        private long pending;
        private long processing;
        private long sent;
        private long failed;
        private long dead;
    }
}
