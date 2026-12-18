package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.UpdateSystemSettingsRequest;
import com.velaro.velaro_backend.dto.response.PublicSettingsResponse;
import com.velaro.velaro_backend.dto.response.SystemSettingResponse;
import com.velaro.velaro_backend.entity.SystemSetting;
import com.velaro.velaro_backend.repository.SystemSettingRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SystemSettingService {

    public static final String KEY_PAYMENT_COD = "payment.cod.enabled";
    public static final String KEY_PAYMENT_VNPAY = "payment.vnpay.enabled";
    public static final String KEY_PAYMENT_SEPAY = "payment.sepay.enabled";
    public static final String KEY_MAINTENANCE_ENABLED = "store.maintenance.enabled";
    public static final String KEY_MAINTENANCE_MESSAGE = "store.maintenance.message";
    public static final String KEY_AI_CHATBOX_ENABLED = "ai.chatbox.enabled";

    private static final String DEFAULT_MAINTENANCE_MSG =
            "Hệ thống Velaro đang được bảo trì định kỳ để nâng cao trải nghiệm. Quý khách vui lòng quay lại sau ít phút.";

    private final SystemSettingRepository systemSettingRepository;
    private final SecurityLogService securityLogService;

    public PublicSettingsResponse getPublicSettings() {
        Map<String, SystemSetting> map = loadSettingsMap();
        return new PublicSettingsResponse(
                getBoolean(map, KEY_PAYMENT_COD, true),
                getBoolean(map, KEY_PAYMENT_VNPAY, true),
                getBoolean(map, KEY_PAYMENT_SEPAY, true),
                getBoolean(map, KEY_MAINTENANCE_ENABLED, false),
                getString(map, KEY_MAINTENANCE_MESSAGE, DEFAULT_MAINTENANCE_MSG),
                getBoolean(map, KEY_AI_CHATBOX_ENABLED, true)
        );
    }

    public SystemSettingResponse getAdminSettings() {
        Map<String, SystemSetting> map = loadSettingsMap();
        SystemSetting latest = map.values().stream()
                .filter(s -> s.getUpdatedAt() != null)
                .max(Comparator.comparing(SystemSetting::getUpdatedAt))
                .orElse(null);

        return new SystemSettingResponse(
                getBoolean(map, KEY_PAYMENT_COD, true),
                getBoolean(map, KEY_PAYMENT_VNPAY, true),
                getBoolean(map, KEY_PAYMENT_SEPAY, true),
                getBoolean(map, KEY_MAINTENANCE_ENABLED, false),
                getString(map, KEY_MAINTENANCE_MESSAGE, DEFAULT_MAINTENANCE_MSG),
                getBoolean(map, KEY_AI_CHATBOX_ENABLED, true),
                latest != null ? latest.getUpdatedBy() : null,
                latest != null ? latest.getUpdatedAt() : null
        );
    }

    @Transactional
    public SystemSettingResponse updateSettings(UpdateSystemSettingsRequest request, HttpServletRequest httpRequest) {
        Map<String, SystemSetting> current = loadSettingsMap();

        boolean nextCod = request.getCodEnabled() != null
                ? request.getCodEnabled()
                : getBoolean(current, KEY_PAYMENT_COD, true);
        boolean nextVnpay = request.getVnpayEnabled() != null
                ? request.getVnpayEnabled()
                : getBoolean(current, KEY_PAYMENT_VNPAY, true);
        boolean nextSepay = request.getSepayEnabled() != null
                ? request.getSepayEnabled()
                : getBoolean(current, KEY_PAYMENT_SEPAY, true);

        if (!nextCod && !nextVnpay && !nextSepay) {
            throw new RuntimeException("Phải giữ ít nhất một cổng thanh toán đang hoạt động (COD, VNPAY hoặc SePay).");
        }

        boolean nextMaintenance = request.getMaintenanceEnabled() != null
                ? request.getMaintenanceEnabled()
                : getBoolean(current, KEY_MAINTENANCE_ENABLED, false);
        String nextMessage = request.getMaintenanceMessage() != null && !request.getMaintenanceMessage().isBlank()
                ? request.getMaintenanceMessage().trim()
                : getString(current, KEY_MAINTENANCE_MESSAGE, DEFAULT_MAINTENANCE_MSG);
        boolean nextAi = request.getAiChatboxEnabled() != null
                ? request.getAiChatboxEnabled()
                : getBoolean(current, KEY_AI_CHATBOX_ENABLED, true);

        String actor = securityLogService.resolveCurrentActorEmail();
        LocalDateTime now = LocalDateTime.now();

        saveSetting(KEY_PAYMENT_COD, String.valueOf(nextCod), actor, now);
        saveSetting(KEY_PAYMENT_VNPAY, String.valueOf(nextVnpay), actor, now);
        saveSetting(KEY_PAYMENT_SEPAY, String.valueOf(nextSepay), actor, now);
        saveSetting(KEY_MAINTENANCE_ENABLED, String.valueOf(nextMaintenance), actor, now);
        saveSetting(KEY_MAINTENANCE_MESSAGE, nextMessage, actor, now);
        saveSetting(KEY_AI_CHATBOX_ENABLED, String.valueOf(nextAi), actor, now);

        securityLogService.logCurrentActorAction(
                "UPDATE_SETTINGS",
                String.format(
                        "Cập nhật cấu hình nền tảng (COD=%s, VNPAY=%s, SePay=%s, Bảo trì=%s, AI=%s)",
                        nextCod, nextVnpay, nextSepay, nextMaintenance, nextAi
                ),
                httpRequest
        );

        return new SystemSettingResponse(
                nextCod, nextVnpay, nextSepay, nextMaintenance, nextMessage, nextAi, actor, now
        );
    }

    private void saveSetting(String key, String value, String actor, LocalDateTime now) {
        SystemSetting entity = systemSettingRepository.findById(key).orElseGet(SystemSetting::new);
        entity.setSettingKey(key);
        entity.setSettingValue(value);
        entity.setUpdatedBy(actor);
        entity.setUpdatedAt(now);
        systemSettingRepository.save(entity);
    }

    private Map<String, SystemSetting> loadSettingsMap() {
        Map<String, SystemSetting> map = new HashMap<>();
        for (SystemSetting item : systemSettingRepository.findAll()) {
            map.put(item.getSettingKey(), item);
        }
        return map;
    }

    private boolean getBoolean(Map<String, SystemSetting> map, String key, boolean defaultValue) {
        SystemSetting setting = map.get(key);
        if (setting == null || setting.getSettingValue() == null) return defaultValue;
        return Boolean.parseBoolean(setting.getSettingValue().trim());
    }

    private String getString(Map<String, SystemSetting> map, String key, String defaultValue) {
        SystemSetting setting = map.get(key);
        if (setting == null || setting.getSettingValue() == null || setting.getSettingValue().isBlank()) {
            return defaultValue;
        }
        return setting.getSettingValue();
    }
}
