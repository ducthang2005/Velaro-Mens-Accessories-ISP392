package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;
import java.util.Optional;


public interface VoucherRepository extends JpaRepository<Voucher, Integer> {
    Optional<Voucher> findByVoucherCode(String voucherCode);
    List<Voucher> findByStatus(String status);
}
