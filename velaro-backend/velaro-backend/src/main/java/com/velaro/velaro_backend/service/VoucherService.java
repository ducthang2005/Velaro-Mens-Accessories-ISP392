package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.ExtendVoucherRequest;
import com.velaro.velaro_backend.dto.request.VoucherRequest;
import com.velaro.velaro_backend.dto.response.VoucherResponse;

import java.math.BigDecimal;
import java.util.List;

public interface VoucherService {
    VoucherResponse createVoucher(VoucherRequest request);

    VoucherResponse updateVoucher(int voucherId, VoucherRequest request);

    VoucherResponse extendVoucher(int voucherId, ExtendVoucherRequest request);

    int extendAllExpiredVouchers(ExtendVoucherRequest request);

    void deleteVoucher(int voucherId);

    VoucherResponse getVoucherById(int voucherId);

    List<VoucherResponse> getAllVouchers();

    VoucherResponse getVoucherByCode(String code);

    List<VoucherResponse> getAvailableVouchersForUser(String email);

    BigDecimal calculateDiscountAndValidate(String voucherCode, String email, BigDecimal totalCartValue,
            int totalCartItems);

    // Preview voucher cho checkout - có check account (scope/targeted)
    java.util.Map<String, Object> previewVoucher(String voucherCode, String email, BigDecimal totalCartValue,
            int totalCartItems);
}
