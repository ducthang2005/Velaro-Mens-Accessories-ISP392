package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class SystemAlertService {

    private static final String COOLDOWN_PREFIX = "velaro:alert:cooldown:";
    private static final long COOLDOWN_MINUTES = 30L;

    private final EmailService emailService;
    private final AccountRepository accountRepository;
    private final StringRedisTemplate redisTemplate;
    private final boolean redisEnabled;
    private final String configuredAlertEmail;

    private final Map<String, Long> cooldownMap = new ConcurrentHashMap<>();

    @Autowired
    public SystemAlertService(
            EmailService emailService,
            AccountRepository accountRepository,
            ObjectProvider<StringRedisTemplate> redisTemplateProvider,
            @Value("${app.redis.enabled:false}") boolean redisEnabled,
            @Value("${app.monitoring.alert-email:}") String configuredAlertEmail) {
        this.emailService = emailService;
        this.accountRepository = accountRepository;
        this.redisTemplate = redisTemplateProvider.getIfAvailable();
        this.redisEnabled = redisEnabled;
        this.configuredAlertEmail = configuredAlertEmail;
    }

    public void alertLoginBlocked(String email, String ipAddress) {
        String safeEmail = HtmlUtils.htmlEscape(email != null ? email : "N/A");
        String safeIp = HtmlUtils.htmlEscape(ipAddress != null ? ipAddress : "N/A");
        String alertKey = "login_blocked:" + (ipAddress != null && !ipAddress.isBlank() ? ipAddress : email);
        String subject = "[Velaro Alert] Phát hiện khóa tạm đăng nhập bất thường";
        String body = "<p>Hệ thống vừa kích hoạt khóa tạm đăng nhập do thử sai quá số lần cho phép.</p>"
                + "<ul>"
                + "<li><strong>Email:</strong> " + safeEmail + "</li>"
                + "<li><strong>Địa chỉ IP:</strong> " + safeIp + "</li>"
                + "</ul>"
                + "<p>Vui lòng kiểm tra trang Nhật ký bảo mật trên Admin Portal.</p>";
        sendAlert(alertKey, subject, body);
    }

    public void alertEmailDead(Long deliveryId, String recipientEmail, String emailSubject, String lastError) {
        String safeRecipient = HtmlUtils.htmlEscape(recipientEmail != null ? recipientEmail : "N/A");
        String safeSubject = HtmlUtils.htmlEscape(emailSubject != null ? emailSubject : "N/A");
        String safeError = HtmlUtils.htmlEscape(lastError != null ? lastError : "Unknown error");
        String subject = "[Velaro Alert] Có email hệ thống chuyển sang trạng thái DEAD";
        String body = "<p>Một email trong hàng đợi thông báo đã không thể gửi đi sau số lần thử tối đa.</p>"
                + "<ul>"
                + "<li><strong>ID bản ghi:</strong> #" + deliveryId + "</li>"
                + "<li><strong>Người nhận:</strong> " + safeRecipient + "</li>"
                + "<li><strong>Tiêu đề:</strong> " + safeSubject + "</li>"
                + "<li><strong>Lỗi gần nhất:</strong> " + safeError + "</li>"
                + "</ul>"
                + "<p>Vui lòng truy cập trang Quản lý Email hệ thống để kiểm tra và gửi lại.</p>";
        sendAlert("email_dead", subject, body);
    }

    private void sendAlert(String alertKey, String subject, String htmlBody) {
        if (!acquireCooldown(alertKey)) {
            return;
        }
        try {
            List<String> recipients = resolveRecipients();
            if (recipients.isEmpty()) {
                log.warn("No alert recipients configured for alert [{}]", alertKey);
                return;
            }
            for (String recipient : recipients) {
                try {
                    emailService.sendEmail(recipient, "Velaro Admin", subject, htmlBody);
                } catch (Exception ex) {
                    log.warn("Failed to send alert [{}] to {}: {}", alertKey, recipient, ex.getMessage());
                }
            }
        } catch (Exception ex) {
            log.warn("Unexpected error while dispatching system alert [{}]: {}", alertKey, ex.getMessage());
        }
    }

    private boolean acquireCooldown(String alertKey) {
        if (redisEnabled && redisTemplate != null) {
            try {
                Boolean acquired = redisTemplate.opsForValue().setIfAbsent(
                        COOLDOWN_PREFIX + alertKey,
                        "1",
                        Duration.ofMinutes(COOLDOWN_MINUTES));
                return Boolean.TRUE.equals(acquired);
            } catch (Exception ex) {
                log.warn("Redis cooldown check failed for [{}], falling back to in-memory: {}", alertKey, ex.getMessage());
            }
        }
        long now = System.currentTimeMillis();
        long expiresAt = now + COOLDOWN_MINUTES * 60_000L;
        Long prev = cooldownMap.get(alertKey);
        if (prev != null && now < prev) {
            return false;
        }
        cooldownMap.put(alertKey, expiresAt);
        return true;
    }

    private List<String> resolveRecipients() {
        Set<String> emails = new LinkedHashSet<>();
        if (configuredAlertEmail != null && !configuredAlertEmail.isBlank()) {
            for (String part : configuredAlertEmail.split(",")) {
                String trimmed = part.trim();
                if (!trimmed.isEmpty()) {
                    emails.add(trimmed);
                }
            }
        }
        if (emails.isEmpty()) {
            List<Account> admins = accountRepository.findByRoleIgnoreCaseOrderByCreatedAtDesc("admin");
            for (Account admin : admins) {
                if ("active".equalsIgnoreCase(admin.getStatus())
                        && admin.getEmail() != null
                        && !admin.getEmail().isBlank()) {
                    emails.add(admin.getEmail().trim());
                }
            }
        }
        return new ArrayList<>(emails);
    }
}
