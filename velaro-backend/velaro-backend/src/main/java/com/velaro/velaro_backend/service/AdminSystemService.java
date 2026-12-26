package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.response.AdminSystemOverviewResponse;
import com.velaro.velaro_backend.dto.response.EmailDeliveryResponse;
import com.velaro.velaro_backend.notification.entity.NotificationDelivery;
import com.velaro.velaro_backend.notification.repository.NotificationDeliveryRepository;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.SecurityLogRepository;
import com.velaro.velaro_backend.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.redis.connection.RedisConnection;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import software.amazon.awssdk.services.s3.S3Client;

import javax.sql.DataSource;
import java.lang.management.ManagementFactory;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

@Service
@RequiredArgsConstructor
public class AdminSystemService {

    private static final long PROBE_CACHE_TTL_MS = 30_000L;
    private static final int PROBE_TIMEOUT_MS = 3_000;

    private final DataSource dataSource;
    private final AccountRepository accountRepository;
    private final SecurityLogRepository securityLogRepository;
    private final NotificationDeliveryRepository notificationDeliveryRepository;
    private final SecurityLogService securityLogService;
    private final ObjectProvider<StringRedisTemplate> redisTemplateProvider;
    private final ObjectProvider<S3Client> s3ClientProvider;
    private final JwtUtil jwtUtil;
    private final SystemErrorMetricsService systemErrorMetricsService;

    private final RestTemplate probeRestTemplate = createProbeRestTemplate();
    private final AtomicReference<CachedProbeResult> cachedProbe = new AtomicReference<>();

    @Value("${app.redis.enabled:false}")
    private boolean redisEnabled;

    @Value("${brevo.api.key:}")
    private String brevoApiKey;

    @Value("${brevo.base-url:https://api.brevo.com/v3}")
    private String brevoBaseUrl;

    @Value("${app.notification.email-worker.enabled:true}")
    private boolean emailWorkerEnabled;

    @Value("${cloudflare.r2.accessKey:}")
    private String r2AccessKey;

    @Value("${cloudflare.r2.secretKey:}")
    private String r2SecretKey;

    @Value("${cloudflare.r2.bucketName:velaro-avatars}")
    private String r2BucketName;

    @Value("${ghn.token:}")
    private String ghnToken;

    @Value("${ghn.base-url:https://dev-online-gateway.ghn.vn}")
    private String ghnBaseUrl;

    @Value("${vnpay.tmnCode:}")
    private String vnpayTmnCode;

    @Value("${vnpay.hashSecret:}")
    private String vnpayHashSecret;

    @Value("${sepay.api.token:}")
    private String sepayApiToken;

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    public AdminSystemOverviewResponse getSystemOverview() {
        return getSystemOverview(false);
    }

    public AdminSystemOverviewResponse getSystemOverview(boolean liveProbe) {
        List<AdminSystemOverviewResponse.ServiceStatusItem> services = resolveServiceStatuses(liveProbe);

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
        long blocked24h = securityLogRepository.countByActionAndTimestampAfter("LOGIN_BLOCKED", since24h);
        List<AdminSystemOverviewResponse.SuspiciousIpItem> topFailedIps =
                securityLogRepository.findTopFailedIpsSince(since24h, PageRequest.of(0, 5)).stream()
                        .map(row -> new AdminSystemOverviewResponse.SuspiciousIpItem(
                                String.valueOf(row[0]),
                                ((Number) row[1]).longValue()
                        ))
                        .toList();
        AdminSystemOverviewResponse.SecuritySummary securitySummary =
                new AdminSystemOverviewResponse.SecuritySummary(failed24h, success24h, blocked24h, topFailedIps);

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

        long runtimeErrors24h = systemErrorMetricsService.getErrorCountLast24h();
        List<AdminSystemOverviewResponse.SystemAlertItem> alerts =
                buildAlerts(runtimeErrors24h, failed24h, blocked24h, emailQueue);

        return new AdminSystemOverviewResponse(
                services, jvm, accountSummary, securitySummary, emailQueue, recentLogs, runtimeErrors24h, alerts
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

    private List<AdminSystemOverviewResponse.ServiceStatusItem> resolveServiceStatuses(boolean liveProbe) {
        if (!liveProbe) {
            return buildServiceStatuses(false);
        }
        long now = System.currentTimeMillis();
        CachedProbeResult cached = cachedProbe.get();
        if (cached != null && (now - cached.timestampMs()) < PROBE_CACHE_TTL_MS) {
            return cached.services();
        }
        List<AdminSystemOverviewResponse.ServiceStatusItem> fresh = buildServiceStatuses(true);
        cachedProbe.set(new CachedProbeResult(now, fresh));
        return fresh;
    }

    private List<AdminSystemOverviewResponse.ServiceStatusItem> buildServiceStatuses(boolean liveProbe) {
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

        // 2. Redis Cache & Session
        items.add(checkRedisStatus());

        // 3. Brevo Email Worker
        items.add(checkBrevoStatus(liveProbe));

        // 4. Cloudflare R2
        items.add(checkR2Status(liveProbe));

        // 5. GHN Logistics
        items.add(checkGhnStatus(liveProbe));

        // 6. VNPAY Sandbox (config check only to avoid polluting transactions)
        boolean hasVnpay = hasText(vnpayTmnCode) && hasText(vnpayHashSecret);
        items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                "vnpay",
                "Cổng thanh toán VNPAY",
                hasVnpay ? "UP" : "DEGRADED",
                hasVnpay ? "Đã cấu hình TmnCode & Secret (kiểm tra cấu hình)" : "Thiếu VNPAY_HASH_SECRET",
                null
        ));

        // 7. SePay VietQR (config check only)
        boolean hasSepay = hasText(sepayApiToken);
        items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                "sepay",
                "Chuyển khoản SePay",
                hasSepay ? "UP" : "DEGRADED",
                hasSepay ? "Sẵn sàng đối soát VietQR (kiểm tra cấu hình)" : "Thiếu SEPAY_API_TOKEN",
                null
        ));

        // 8. Gemini AI (config check only to avoid consuming quota)
        boolean hasGemini = hasText(geminiApiKey);
        items.add(new AdminSystemOverviewResponse.ServiceStatusItem(
                "gemini",
                "Trợ lý Gemini AI",
                hasGemini ? "UP" : "DEGRADED",
                hasGemini ? "Đã cấu hình API Key (kiểm tra cấu hình)" : "Thiếu GEMINI_API_KEY",
                null
        ));

        return items;
    }

    private AdminSystemOverviewResponse.ServiceStatusItem checkRedisStatus() {
        StringRedisTemplate template = redisTemplateProvider.getIfAvailable();
        if (!redisEnabled || template == null) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "redis",
                    "Redis Cache & Session",
                    "DISABLED",
                    "Đang chạy fallback in-memory",
                    null
            );
        }
        long startNs = System.nanoTime();
        try {
            String pong = template.execute((RedisConnection conn) -> conn.ping());
            long latencyMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000);
            boolean ok = pong != null && pong.equalsIgnoreCase("PONG");
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "redis",
                    "Redis Cache & Session",
                    ok ? "UP" : "DEGRADED",
                    ok ? "Kết nối Redis ổn định" : "Phản hồi bất thường: " + pong,
                    latencyMs
            );
        } catch (Exception ex) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "redis",
                    "Redis Cache & Session",
                    "DEGRADED",
                    "Lỗi kết nối Redis: " + ex.getMessage(),
                    null
            );
        }
    }

    private AdminSystemOverviewResponse.ServiceStatusItem checkBrevoStatus(boolean liveProbe) {
        boolean hasBrevo = hasText(brevoApiKey);
        if (!emailWorkerEnabled) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "brevo", "Brevo Email Worker", "DISABLED", "Worker đang tắt theo cấu hình", null);
        }
        if (!hasBrevo) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "brevo", "Brevo Email Worker", "DEGRADED", "Thiếu BREVO_API_KEY", null);
        }
        if (!liveProbe) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "brevo", "Brevo Email Worker", "UP", "Worker đang hoạt động", null);
        }
        long startNs = System.nanoTime();
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("api-key", brevoApiKey.trim());
            String url = trimTrailingSlash(brevoBaseUrl) + "/account";
            ResponseEntity<String> resp = probeRestTemplate.exchange(
                    url, HttpMethod.GET, new HttpEntity<>(headers), String.class);
            long latencyMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000);
            boolean ok = resp.getStatusCode().is2xxSuccessful();
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "brevo",
                    "Brevo Email Worker",
                    ok ? "UP" : "DEGRADED",
                    ok ? "Kết nối API Brevo ổn định" : "Brevo trả HTTP " + resp.getStatusCode().value(),
                    latencyMs
            );
        } catch (Exception ex) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "brevo", "Brevo Email Worker", "DEGRADED", "Probe Brevo thất bại: " + shortMsg(ex), null);
        }
    }

    private AdminSystemOverviewResponse.ServiceStatusItem checkR2Status(boolean liveProbe) {
        boolean hasR2 = hasText(r2AccessKey) && hasText(r2SecretKey);
        if (!hasR2) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "r2", "Cloudflare R2 Storage", "DEGRADED", "Thiếu khóa truy cập R2", null);
        }
        if (!liveProbe) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "r2", "Cloudflare R2 Storage", "UP", "Đã cấu hình lưu trữ ảnh", null);
        }
        S3Client s3Client = s3ClientProvider.getIfAvailable();
        if (s3Client == null) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "r2", "Cloudflare R2 Storage", "DEGRADED", "S3Client chưa sẵn sàng", null);
        }
        long startNs = System.nanoTime();
        try {
            s3Client.headBucket(b -> b.bucket(r2BucketName));
            long latencyMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000);
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "r2", "Cloudflare R2 Storage", "UP", "Kết nối bucket R2 ổn định", latencyMs);
        } catch (Exception ex) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "r2", "Cloudflare R2 Storage", "DEGRADED", "Probe R2 thất bại: " + shortMsg(ex), null);
        }
    }

    private AdminSystemOverviewResponse.ServiceStatusItem checkGhnStatus(boolean liveProbe) {
        boolean hasGhn = hasText(ghnToken);
        if (!hasGhn) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "ghn", "Giao Hàng Nhanh (GHN)", "DEGRADED", "Thiếu GHN_TOKEN", null);
        }
        if (!liveProbe) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "ghn", "Giao Hàng Nhanh (GHN)", "UP", "Sẵn sàng đồng bộ vận đơn", null);
        }
        long startNs = System.nanoTime();
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Token", ghnToken.trim());
            String url = trimTrailingSlash(ghnBaseUrl) + "/shiip/public-api/master-data/province";
            ResponseEntity<String> resp = probeRestTemplate.exchange(
                    url, HttpMethod.GET, new HttpEntity<>(headers), String.class);
            long latencyMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000);
            boolean ok = resp.getStatusCode().is2xxSuccessful();
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "ghn",
                    "Giao Hàng Nhanh (GHN)",
                    ok ? "UP" : "DEGRADED",
                    ok ? "Kết nối API GHN ổn định" : "GHN trả HTTP " + resp.getStatusCode().value(),
                    latencyMs
            );
        } catch (Exception ex) {
            return new AdminSystemOverviewResponse.ServiceStatusItem(
                    "ghn", "Giao Hàng Nhanh (GHN)", "DEGRADED", "Probe GHN thất bại: " + shortMsg(ex), null);
        }
    }

    private List<AdminSystemOverviewResponse.SystemAlertItem> buildAlerts(
            long runtimeErrors24h,
            long failedLoginsLast24h,
            long blockedLoginsLast24h,
            AdminSystemOverviewResponse.EmailQueueSummary emailQueue) {
        List<AdminSystemOverviewResponse.SystemAlertItem> alerts = new ArrayList<>();
        if (jwtUtil.isUsingDefaultSecret()) {
            alerts.add(new AdminSystemOverviewResponse.SystemAlertItem(
                    "CRITICAL",
                    "JWT_DEFAULT_SECRET",
                    "Đang dùng khóa JWT mặc định",
                    "Biến môi trường JWT_SECRET chưa được cấu hình. Hãy thiết lập chuỗi bí mật tối thiểu 32 ký tự trên môi trường production."
            ));
        }
        if (runtimeErrors24h > 0) {
            alerts.add(new AdminSystemOverviewResponse.SystemAlertItem(
                    "CRITICAL",
                    "RUNTIME_ERRORS_5XX",
                    "Phát hiện lỗi máy chủ 5xx",
                    "Ghi nhận " + runtimeErrors24h + " lỗi hệ thống chưa xử lý trong 24 giờ qua. Vui lòng đối chiếu log theo X-Trace-Id."
            ));
        }
        if (blockedLoginsLast24h > 0) {
            alerts.add(new AdminSystemOverviewResponse.SystemAlertItem(
                    "WARNING",
                    "LOGIN_BLOCKED_DETECTED",
                    "Có lượt đăng nhập bị khóa tạm",
                    "Hệ thống đã chặn " + blockedLoginsLast24h + " lượt đăng nhập bất thường trong 24 giờ qua."
            ));
        }
        if (failedLoginsLast24h >= 20) {
            alerts.add(new AdminSystemOverviewResponse.SystemAlertItem(
                    "WARNING",
                    "HIGH_FAILED_LOGINS",
                    "Đăng nhập thất bại tăng cao",
                    "Ghi nhận " + failedLoginsLast24h + " lượt đăng nhập lỗi trong 24 giờ qua."
            ));
        }
        if (emailQueue.getDead() > 0) {
            alerts.add(new AdminSystemOverviewResponse.SystemAlertItem(
                    "WARNING",
                    "EMAIL_DEAD_DETECTED",
                    "Có email không gửi được",
                    "Hiện có " + emailQueue.getDead() + " email ở trạng thái DEAD cần kiểm tra và gửi lại."
            ));
        }
        return alerts;
    }

    private static RestTemplate createProbeRestTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(PROBE_TIMEOUT_MS);
        factory.setReadTimeout(PROBE_TIMEOUT_MS);
        return new RestTemplate(factory);
    }

    private String trimTrailingSlash(String url) {
        if (url == null) return "";
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }

    private String shortMsg(Exception ex) {
        String msg = ex.getMessage();
        if (msg == null || msg.isBlank()) return ex.getClass().getSimpleName();
        return msg.length() <= 100 ? msg : msg.substring(0, 100);
    }

    private record CachedProbeResult(
            long timestampMs,
            List<AdminSystemOverviewResponse.ServiceStatusItem> services) {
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
