package com.velaro.velaro_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.velaro.velaro_backend.entity.Account;

public interface AccountRepository extends JpaRepository<Account, Integer> {
    Optional<Account> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    boolean existsByPhoneAndAccountIdNot(String phone, Integer accountId);

    java.util.List<Account> findByRoleIn(java.util.List<String> roles);

}
