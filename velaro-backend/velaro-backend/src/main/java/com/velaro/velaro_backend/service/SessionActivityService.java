package com.velaro.velaro_backend.service;

import org.springframework.stereotype.Service;

import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;

@Service
public class SessionActivityService {

    // Thoi gian toi da khong hoat dong truoc khi bi coi la het phien (phut)
    private static final long TIMEOUT_MINUTES = 30;

    // email -> thoi diem hoat dong gan nhat (epoch millis)
    private final Map<String, Long> lastActivityMap = new ConcurrentHashMap<>();

    // Goi moi khi co request hop le, tra ve false neu da het phien do khong hoat dong
    public boolean isSessionValid(String email) {
        Long lastActivity = lastActivityMap.get(email);
        if (lastActivity == null) {
            // lan dau tien thay email nay (server moi restart hoac lan dau sau khi login) -> coi la hop le, bat dau tinh gio tu day
            updateActivity(email);
            return true;
        }

        long elapsedMinutes = (System.currentTimeMillis() - lastActivity) / (60 * 1000);
        if (elapsedMinutes > TIMEOUT_MINUTES) {
            lastActivityMap.remove(email);
            return false;
        }

        updateActivity(email);
        return true;
    }

    public void updateActivity(String email) {
        lastActivityMap.put(email, System.currentTimeMillis());
    }

    // Goi khi logout thu cong (neu co endpoint logout)
    public void invalidateSession(String email) {
        lastActivityMap.remove(email);
    }
}