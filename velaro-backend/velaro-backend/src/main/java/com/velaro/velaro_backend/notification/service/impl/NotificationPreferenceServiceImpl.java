package com.velaro.velaro_backend.notification.service.impl;

import com.velaro.velaro_backend.notification.dto.NotificationPreferenceDto;
import com.velaro.velaro_backend.notification.entity.NotificationPreference;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.repository.NotificationPreferenceRepository;
import com.velaro.velaro_backend.notification.service.NotificationPreferenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationPreferenceServiceImpl implements NotificationPreferenceService {

    private final NotificationPreferenceRepository preferenceRepository;

    @Override
    @Transactional(readOnly = true)
    public List<NotificationPreferenceDto> getPreferences(int accountId) {
        Map<String, NotificationPreference> existingByCategory = preferenceRepository.findByAccountId(accountId)
                .stream()
                .collect(Collectors.toMap(
                        p -> p.getCategory().toUpperCase(),
                        Function.identity(),
                        (a, b) -> a));

        List<NotificationPreferenceDto> result = new ArrayList<>();
        for (NotificationCategory category : NotificationCategory.values()) {
            NotificationPreference existing = existingByCategory.get(category.name());
            boolean inApp = existing != null ? Boolean.TRUE.equals(existing.getInAppEnabled()) : true;
            boolean email = existing != null ? Boolean.TRUE.equals(existing.getEmailEnabled()) : true;
            result.add(NotificationPreferenceDto.builder()
                    .category(category.name())
                    .displayName(category.getDisplayName())
                    .optOutEligible(category.isOptOutEligible())
                    .inAppEnabled(inApp)
                    .emailEnabled(email)
                    .build());
        }
        return result;
    }

    @Override
    @Transactional
    public List<NotificationPreferenceDto> updatePreferences(int accountId, List<NotificationPreferenceDto> requests) {
        if (requests != null) {
            LocalDateTime now = LocalDateTime.now();
            for (NotificationPreferenceDto req : requests) {
                if (req.getCategory() == null || req.getCategory().isBlank()) {
                    continue;
                }
                NotificationCategory category;
                try {
                    category = NotificationCategory.valueOf(req.getCategory().trim().toUpperCase());
                } catch (IllegalArgumentException ignored) {
                    continue;
                }

                NotificationPreference pref = preferenceRepository
                        .findByAccountIdAndCategory(accountId, category.name())
                        .orElseGet(() -> {
                            NotificationPreference created = new NotificationPreference();
                            created.setAccountId(accountId);
                            created.setCategory(category.name());
                            created.setCreatedAt(now);
                            return created;
                        });

                pref.setInAppEnabled(req.isInAppEnabled());
                pref.setEmailEnabled(req.isEmailEnabled());
                pref.setUpdatedAt(now);
                preferenceRepository.save(pref);
            }
        }
        return getPreferences(accountId);
    }
}
