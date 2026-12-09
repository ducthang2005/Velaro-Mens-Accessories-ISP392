package com.velaro.velaro_backend.notification.repository;

import com.velaro.velaro_backend.notification.entity.NotificationPreference;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationPreferenceRepository extends JpaRepository<NotificationPreference, Integer> {

    List<NotificationPreference> findByAccountId(Integer accountId);

    Optional<NotificationPreference> findByAccountIdAndCategory(Integer accountId, String category);

    List<NotificationPreference> findByAccountIdInAndCategory(List<Integer> accountIds, String category);
}
