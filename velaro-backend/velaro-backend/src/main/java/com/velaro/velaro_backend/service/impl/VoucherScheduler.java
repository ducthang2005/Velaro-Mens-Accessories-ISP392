package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.entity.Voucher;
import com.velaro.velaro_backend.repository.VoucherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VoucherScheduler {

    private final VoucherRepository voucherRepository;

    // Runs every minute to check for expired vouchers
    @Scheduled(fixedRate = 60000)
    public void expireVouchers() {
        LocalDateTime now = LocalDateTime.now();
        List<Voucher> activeVouchers = voucherRepository.findByStatus("active");
        
        for (Voucher voucher : activeVouchers) {
            if (voucher.getEndDate() != null && now.isAfter(voucher.getEndDate())) {
                voucher.setStatus("Expired");
                voucherRepository.save(voucher);
                System.out.println("Voucher " + voucher.getVoucherCode() + " has expired.");
            }
        }
    }
}
