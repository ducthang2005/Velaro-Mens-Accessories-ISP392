package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.UserVoucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserVoucherRepository extends JpaRepository<UserVoucher, Integer> {
    Optional<UserVoucher> findByAccountAccountIdAndVoucherVoucherId(int accountId, int voucherId);
}
