package com.velaro.velaro_backend.notification.service;

import com.velaro.velaro_backend.notification.dto.NotificationPreferenceDto;

import java.util.List;

public interface NotificationPreferenceService {

    List<NotificationPreferenceDto> getPreferences(int accountId);

    List<NotificationPreferenceDto> updatePreferences(int accountId, List<NotificationPreferenceDto> requests);
}
