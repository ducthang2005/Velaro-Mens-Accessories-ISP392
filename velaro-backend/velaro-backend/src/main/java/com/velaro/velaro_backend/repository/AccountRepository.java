package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Integer> {
    Optional<Account> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    boolean existsByPhoneAndAccountIdNot(String phone, Integer accountId);
    java.util.List<Account> findByRoleIn(java.util.List<String> roles);
}
