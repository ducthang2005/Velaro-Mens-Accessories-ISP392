package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.UserVoucher;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;



public interface UserVoucherRepository extends JpaRepository<UserVoucher, Integer> {
    List<UserVoucher> findByAccountAccountIdAndVoucherVoucherId(int accountId, int voucherId);
    void deleteByVoucherVoucherId(int voucherId);
}
