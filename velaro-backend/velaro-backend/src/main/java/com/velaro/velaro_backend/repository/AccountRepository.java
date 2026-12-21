package com.velaro.velaro_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.velaro.velaro_backend.entity.Account;

public interface AccountRepository extends JpaRepository<Account, Integer> {
    Optional<Account> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    boolean existsByPhoneAndAccountIdNot(String phone, Integer accountId);

    List<Account> findByRoleIn(List<String> roles);

    List<Account> findByRoleIgnoreCaseOrderByCreatedAtDesc(String role);

    long countByRoleIgnoreCase(String role);

    long countByStatusIgnoreCase(String status);

    @Query("""
            SELECT a FROM Account a
            WHERE LOWER(COALESCE(a.status, 'active')) = 'active'
              AND a.accountId > :lastId
              AND (:targetRole = 'ALL' OR LOWER(a.role) = LOWER(:targetRole))
            ORDER BY a.accountId ASC
            """)
    List<Account> findNextCampaignBatch(
            @Param("lastId") int lastId,
            @Param("targetRole") String targetRole,
            Pageable pageable);

    @Query("""
            SELECT COUNT(a) FROM Account a
            WHERE LOWER(COALESCE(a.status, 'active')) = 'active'
              AND (:targetRole = 'ALL' OR LOWER(a.role) = LOWER(:targetRole))
            """)
    long countActiveCampaignTargets(@Param("targetRole") String targetRole);
}
