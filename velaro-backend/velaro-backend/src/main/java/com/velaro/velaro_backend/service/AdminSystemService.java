package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.response.AdminSystemOverviewResponse;
import com.velaro.velaro_backend.dto.response.EmailDeliveryResponse;
import com.velaro.velaro_backend.notification.entity.NotificationDelivery;
import com.velaro.velaro_backend.notification.repository.NotificationDeliveryRepository;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.SecurityLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;
import java.lang.management.ManagementFactory;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminSystemService {

    private final DataSource dataSource;
    private final AccountRepository accountRepository;
    private final SecurityLogRepository securityLogRepository;
    private final NotificationDeliveryRepository notificationDeliveryRepository;
    private final SecurityLogService securityLogService;

    @Value("${brevo.api.key:}")
    private String brevoApiKey;

    @Value("${app.notification.email-worker.enabled:true}")
    private boolean emailWorkerEnabled;

    @Value("${cloudflare.r2.accessKey:}")
    private String r2AccessKey;

    @Value("${cloudflare.r2.secretKey:}")
    private String r2SecretKey;

    @Value("${ghn.token:}")
    private String ghnToken;

    @Value("${vnpay.tmnCode:}")
    private String vnpayTmnCode;

    @Value("${vnpay.hashSecret:}")
    private String vnpayHashSecret;

    @Value("${sepay.api.token:}")
    private String sepayApiToken;

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    public AdminSystemOverviewResponse getSystemOverview() {
        List<AdminSystemOverviewResponse.ServiceStatusItem> services = buildServiceStatuses();

        Runtime runtime = Runtime.getRuntime();
        long usedMb = (runtime.totalMemory() - runtime.freeMemory()) / (1024 * 1024);
        long maxMb = runtime.maxMemory() / (1024 * 1024);
        long uptimeSeconds = ManagementFactory.getRuntimeMXBean().getUptime() / 1000;
        AdminSystemOverviewResponse.JvmRuntimeInfo jvm = new AdminSystemOverviewResponse.JvmRuntimeInfo(
                uptimeSeconds,
                usedMb,
                maxMb,
                runtime.availableProcessors()
        );

        long totalAccounts = accountRepository.count();
        long admins = accountRepository.countByRoleIgnoreCase("admin");
        long managers = accountRepository.countByRoleIgnoreCase("manager");
        long staffs = accountRepository.countByRoleIgnoreCase("staff");
        long customers = accountRepository.countByRoleIgnoreCase("customer");
        long activeAccounts = accountRepository.countByStatusIgnoreCase("active");
        long inactiveAccounts = Math.max(0, totalAccounts - activeAccounts);
        AdminSystemOverviewResponse.AccountSummary accountSummary =
                new AdminSystemOverviewResponse.AccountSummary(
                        totalAccounts, admins, managers, staffs, customers, activeAccounts, inactiveAccounts
                );

        LocalDateTime since24h = LocalDateTime.now().minusHours(24);
        long failed24h = securityLogRepository.countByActionAndTimestampAfter("LOGIN_FAILED", since24h);
        long success24h = securityLogRepository.countByActionAndTimestampAfter("LOGIN_SUCCESS", since24h);
        List<AdminSystemOverviewResponse.SuspiciousIpItem> topFailedIps =
                securityLogRepository.findTopFailedIpsSince(since24h, PageRequest.of(0, 5)).stream()
                        .map(row -> new AdminSystemOverviewResponse.SuspiciousIpItem(
                                String.valueOf(row[0]),
                                ((Number) row[1]).longValue()
                        ))
                        .toList();
        AdminSystemOverviewResponse.SecuritySummary securitySummary =
                new AdminSystemOverviewResponse.SecuritySummary(failed24h, success24h, topFailedIps);

        AdminSystemOverviewResponse.EmailQueueSummary emailQueue =
                new AdminSystemOverviewResponse.EmailQueueSummary(
                        notificationDeliveryRepository.countByStatus("PENDING"),
                        notificationDeliveryRepository.countByStatus("PROCESSING"),
                        notificationDeliveryRepository.countByStatus("SENT"),
                        notificationDeliveryRepository.countByStatus("FAILED"),
                        notificationDeliveryRepository.countByStatus("DEAD")
                );

        var recentLogs = securityLogRepository.findTop5ByOrderByTimestampDesc().stream()
                .map(securityLogService::toResponse)
                .toList();

        return new AdminSystemOverviewResponse(
                services, jvm, accountSummary, securitySummary, emailQueue, recentLogs
        );
    }

    public List<EmailDeliveryResponse> getEmailDeliveries(String status) {
        List<NotificationDelivery> list;
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            list = notificationDeliveryRepository.findTop100ByStatusOrderByCreatedAtDesc(status.trim().toUpperCase());
        } else {
            list = notificationDeliveryRepository.findTop100ByOrderByCreatedAtDesc();
        }
        return list.stream().map(this::toEmailResponse).toList();
    }

    @Transactional
    public EmailDeliveryResponse retryEmailDelivery(Long id, HttpServletRequest httpRequest) {
        NotificationDelivery delivery = notificationDeliveryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bản ghi gửi email #" + id));

        String currentStatus = delivery.getStatus() != null ? delivery.getStatus().toUpperCase() : "";
        if (!"FAILED".equals(currentStatus) && !"DEAD".equals(currentStatus)) {
            throw new RuntimeException("Chỉ có thể thử gửi lại các email ở trạng thái FAILED hoặc DEAD");
        }

        if ("DEAD".equals(currentStatus)) {
            delivery.setRetryCount(0);
        }
        LocalDateTime now = LocalDateTime.now();
        delivery.setStatus("PENDING");
        delivery.setIsRetryable(true);
        delivery.setLockedAt(null);
        delivery.setNextRetryAt(now);
        delivery.setUpdatedAt(now);

        NotificationDelivery saved = notificationDeliveryRepository.save(delivery);
        securityLogService.logCurrentActorAction(
                "RETRY_EMAIL_DELIVERY",
                "Đưa email #" + saved.getDeliveryId() + " (" + saved.getRecipientEmail() + ") vào hàng đợi gửi lại",
                httpRequest
        );
        return toEmailResponse(saved);
    }

    private List<AdminSystemOverviewResponse.ServiceStatusItem> buildServiceStatuses() {
        List<AdminSystemOverviewResponse.ServiceStatusItem> items = new ArrayList<>();

        // 1. PostgreSQL Database probe
        long startNs = System.nanoTime();
        try (Connection conn = dataSource.getConnection();
             PreparedStatement ps = conn.prepareStatement("SELECT 1")) {
            ps.execute();
            long latencyMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000);
            items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                    "database",
                    "PostgreSQL Database",
                    "UP",
                    "Kết nối ổn định",
                    latencyMs
            ));
        } catch (Exception ex) {
            items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                    "database",
                    "PostgreSQL Database",
                    "DEGRADED",
                    "Lỗi kết nối CSDL: " + ex.getMessage(),
                    null
            ));
        }

        // 2. Brevo Email Worker
        boolean hasBrevo = hasText(brevoApiKey);
        items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                "brevo",
                "Brevo Email Worker",
                emailWorkerEnabled && hasBrevo ? "UP" : emailWorkerEnabled ? "DEGRADED" : "DISABLED",
                !emailWorkerEnabled
                        ? "Worker đang tắt theo cấu hình"
                        : hasBrevo ? "Worker đang hoạt động" : "Thiếu BREVO_API_KEY",
                null
        ));

        // 3. Cloudflare R2
        boolean hasR2 = hasText(r2AccessKey) && hasText(r2SecretKey);
        items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                "r2",
                "Cloudflare R2 Storage",
                hasR2 ? "UP" : "DEGRADED",
                hasR2 ? "Đã cấu hình lưu trữ ảnh" : "Thiếu khóa truy cập R2",
                null
        ));

        // 4. GHN Logistics
        boolean hasGhn = hasText(ghnToken);
        items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                "ghn",
                "Giao Hàng Nhanh (GHN)",
                hasGhn ? "UP" : "DEGRADED",
                hasGhn ? "Sẵn sàng đồng bộ vận đơn" : "Thiếu GHN_TOKEN",
                null
        ));

        // 5. VNPAY Sandbox
        boolean hasVnpay = hasText(vnpayTmnCode) && hasText(vnpayHashSecret);
        items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                "vnpay",
                "Cổng thanh toán VNPAY",
                hasVnpay ? "UP" : "DEGRADED",
                hasVnpay ? "Đã cấu hình TmnCode & Secret" : "Thiếu VNPAY_HASH_SECRET",
                null
        ));

        // 6. SePay VietQR
        boolean hasSepay = hasText(sepayApiToken);
        items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                "sepay",
                "Chuyển khoản SePay",
                hasSepay ? "UP" : "DEGRADED",
                hasSepay ? "Sẵn sàng đối soát VietQR" : "Thiếu SEPAY_API_TOKEN",
                null
        ));

        // 7. Gemini AI
        boolean hasGemini = hasText(geminiApiKey);
        items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                "gemini",
                "Trợ lý Gemini AI",
                hasGemini ? "UP" : "DEGRADED",
                hasGemini ? "Đã cấu hình API Key" : "Thiếu GEMINI_API_KEY",
                null
        ));

        return items;
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private EmailDeliveryResponse toEmailResponse(NotificationDelivery d) {
        return new EmailDeliveryResponse(
                d.getDeliveryId(),
                d.getRecipientEmail(),
                d.getRecipientName(),
                d.getSubject(),
                d.getTemplateCode(),
                d.getStatus(),
                d.getRetryCount(),
                d.getMaxRetries(),
                d.getIsRetryable(),
                d.getLastError(),
                d.getNextRetryAt(),
                d.getSentAt(),
                d.getCreatedAt()
        );
    }
}
