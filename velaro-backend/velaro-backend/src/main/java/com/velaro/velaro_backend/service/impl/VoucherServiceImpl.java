package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.VoucherRequest;
import com.velaro.velaro_backend.dto.response.VoucherResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.UserVoucher;
import com.velaro.velaro_backend.entity.Voucher;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.UserVoucherRepository;
import com.velaro.velaro_backend.repository.VoucherRepository;
import com.velaro.velaro_backend.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VoucherServiceImpl implements VoucherService {

    private final VoucherRepository voucherRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final AccountRepository accountRepository;

    @Override
    public VoucherResponse createVoucher(VoucherRequest request) {
        Voucher voucher = new Voucher();
        mapToEntity(request, voucher);
        return mapToResponse(voucherRepository.save(voucher));
    }

    @Override
    public VoucherResponse updateVoucher(int voucherId, VoucherRequest request) {
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new RuntimeException("Voucher not found"));
        mapToEntity(request, voucher);
        return mapToResponse(voucherRepository.save(voucher));
    }

    @Override
    public void deleteVoucher(int voucherId) {
        if (!voucherRepository.existsById(voucherId)) {
            throw new RuntimeException("Voucher not found");
        }
        voucherRepository.deleteById(voucherId);
    }

    @Override
    public VoucherResponse getVoucherById(int voucherId) {
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new RuntimeException("Voucher not found"));
        return mapToResponse(voucher);
    }

    @Override
    public List<VoucherResponse> getAllVouchers() {
        return voucherRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public VoucherResponse getVoucherByCode(String code) {
        Voucher voucher = voucherRepository.findByVoucherCode(code)
                .orElseThrow(() -> new RuntimeException("MSG10: Voucher is invalid or expired."));
        return mapToResponse(voucher);
    }

    @Override
    public BigDecimal calculateDiscountAndValidate(String voucherCode, String email, BigDecimal totalCartValue) {
        if (voucherCode == null || voucherCode.trim().isEmpty()) {
            return BigDecimal.ZERO;
        }

        Voucher voucher = voucherRepository.findByVoucherCode(voucherCode)
                .orElseThrow(() -> new RuntimeException("MSG10: Voucher is invalid or expired."));

        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        // Validations for MSG10
        if (!"active".equalsIgnoreCase(voucher.getStatus())) {
            throw new RuntimeException("MSG10: Voucher is invalid or expired.");
        }

        LocalDateTime now = LocalDateTime.now();
        if (voucher.getStartDate() != null && now.isBefore(voucher.getStartDate())) {
            throw new RuntimeException("MSG10: Voucher is invalid or expired.");
        }
        if (voucher.getEndDate() != null && now.isAfter(voucher.getEndDate())) {
            throw new RuntimeException("MSG10: Voucher is invalid or expired.");
        }

        if (voucher.getUsageLimit() != null && voucher.getUsedCount() >= voucher.getUsageLimit()) {
            throw new RuntimeException("MSG10: Voucher is invalid or expired.");
        }

        if (voucher.getMinOrderValue() != null && totalCartValue.compareTo(voucher.getMinOrderValue()) < 0) {
            throw new RuntimeException("MSG10: Voucher is invalid or expired.");
        }

        // Check if user has already used this voucher
        userVoucherRepository.findByAccountAccountIdAndVoucherVoucherId(account.getAccountId(), voucher.getVoucherId())
                .ifPresent(uv -> {
                    if ("used".equalsIgnoreCase(uv.getStatus())) {
                        throw new RuntimeException("MSG10: Voucher is invalid or expired.");
                    }
                });

        // calculate discount
        BigDecimal discount = BigDecimal.ZERO;
        if ("percentage".equalsIgnoreCase(voucher.getDiscountType())) {
            // e.g., discountValue = 10 for 10%
            BigDecimal percentage = voucher.getDiscountValue().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
            discount = totalCartValue.multiply(percentage);
            if (voucher.getMaxDiscount() != null && discount.compareTo(voucher.getMaxDiscount()) > 0) {
                discount = voucher.getMaxDiscount();
            }
        } else if ("fixed".equalsIgnoreCase(voucher.getDiscountType()) || "amount".equalsIgnoreCase(voucher.getDiscountType())) {
            discount = voucher.getDiscountValue();
        }

        return discount.min(totalCartValue); // Discount cannot exceed total cart value
    }

    private void mapToEntity(VoucherRequest dto, Voucher entity) {
        entity.setVoucherCode(dto.getVoucherCode());
        entity.setVoucherName(dto.getVoucherName());
        entity.setDiscountType(dto.getDiscountType());
        entity.setDiscountValue(dto.getDiscountValue());
        entity.setMinOrderValue(dto.getMinOrderValue());
        entity.setMaxDiscount(dto.getMaxDiscount());
        entity.setStartDate(dto.getStartDate());
        entity.setEndDate(dto.getEndDate());
        entity.setUsageLimit(dto.getUsageLimit());
        if (dto.getStatus() != null) {
            entity.setStatus(dto.getStatus());
        }
    }

    private VoucherResponse mapToResponse(Voucher entity) {
        VoucherResponse res = new VoucherResponse();
        res.setVoucherId(entity.getVoucherId());
        res.setVoucherCode(entity.getVoucherCode());
        res.setVoucherName(entity.getVoucherName());
        res.setDiscountType(entity.getDiscountType());
        res.setDiscountValue(entity.getDiscountValue());
        res.setMinOrderValue(entity.getMinOrderValue());
        res.setMaxDiscount(entity.getMaxDiscount());
        res.setStartDate(entity.getStartDate());
        res.setEndDate(entity.getEndDate());
        res.setUsageLimit(entity.getUsageLimit());
        res.setUsedCount(entity.getUsedCount());
        res.setStatus(entity.getStatus());
        return res;
    }
}
