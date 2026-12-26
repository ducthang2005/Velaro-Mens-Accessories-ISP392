package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.ExtendVoucherRequest;
import com.velaro.velaro_backend.dto.request.VoucherRequest;
import com.velaro.velaro_backend.dto.response.VoucherResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.Voucher;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.UserVoucherRepository;
import com.velaro.velaro_backend.repository.VoucherRepository;
import com.velaro.velaro_backend.service.SecurityLogService;
import com.velaro.velaro_backend.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Collections;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VoucherServiceImpl implements VoucherService {

    private final VoucherRepository voucherRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final AccountRepository accountRepository;
    private final SecurityLogService securityLogService;

    @Override
    public VoucherResponse createVoucher(VoucherRequest request) {
        Voucher voucher = new Voucher();
        mapToEntity(request, voucher);
        Voucher saved = voucherRepository.save(voucher);
        securityLogService.logCurrentActorAction(
                "VOUCHER_CREATE",
                "Tạo voucher " + saved.getVoucherCode(),
                null
        );
        return mapToResponse(saved);
    }

    @Override
    public VoucherResponse updateVoucher(int voucherId, VoucherRequest request) {
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new RuntimeException("Voucher not found"));
        mapToEntity(request, voucher);
        Voucher saved = voucherRepository.save(voucher);
        securityLogService.logCurrentActorAction(
                "VOUCHER_UPDATE",
                "Cập nhật voucher #" + voucherId + " (" + saved.getVoucherCode() + ")",
                null
        );
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public VoucherResponse extendVoucher(int voucherId, ExtendVoucherRequest request) {
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy voucher"));

        LocalDateTime targetEndDate = resolveTargetEndDate(request);
        if (voucher.getStartDate() != null && voucher.getStartDate().isAfter(targetEndDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ngày kết thúc mới phải sau ngày bắt đầu của voucher");
        }

        voucher.setEndDate(targetEndDate);
        voucher.setStatus("active");
        Voucher saved = voucherRepository.save(voucher);
        securityLogService.logCurrentActorAction(
                "VOUCHER_UPDATE",
                "Gia hạn voucher #" + voucherId + " (" + saved.getVoucherCode() + ") đến " + targetEndDate,
                null
        );
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public int extendAllExpiredVouchers(ExtendVoucherRequest request) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime targetEndDate = resolveTargetEndDate(request);

        List<Voucher> toExtend = voucherRepository.findAll().stream()
                .filter(v -> !"inactive".equalsIgnoreCase(v.getStatus()))
                .filter(v -> "expired".equalsIgnoreCase(v.getStatus())
                        || (v.getEndDate() != null && v.getEndDate().isBefore(now)))
                .filter(v -> v.getUsageLimit() == null || v.getUsedCount() < v.getUsageLimit())
                .filter(v -> v.getStartDate() == null || !v.getStartDate().isAfter(targetEndDate))
                .peek(v -> {
                    v.setEndDate(targetEndDate);
                    v.setStatus("active");
                })
                .collect(Collectors.toList());

        if (toExtend.isEmpty()) {
            return 0;
        }
        voucherRepository.saveAll(toExtend);
        return toExtend.size();
    }

    private LocalDateTime resolveTargetEndDate(ExtendVoucherRequest request) {
        LocalDateTime now = LocalDateTime.now();
        if (request != null && request.getNewEndDate() != null) {
            if (!request.getNewEndDate().isAfter(now)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Ngày kết thúc mới phải ở trong tương lai");
            }
            return request.getNewEndDate();
        }
        int days = (request != null && request.getExtendDays() != null) ? request.getExtendDays() : 90;
        if (days < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số ngày gia hạn phải từ 1 ngày trở lên");
        }
        return now.plusDays(days).withHour(23).withMinute(59).withSecond(59).withNano(0);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void deleteVoucher(int voucherId) {
        Voucher existing = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new RuntimeException("Voucher not found"));
        String code = existing.getVoucherCode();
        try {
            userVoucherRepository.deleteByVoucherVoucherId(voucherId);
            voucherRepository.deleteById(voucherId);
            securityLogService.logCurrentActorAction(
                    "VOUCHER_DELETE",
                    "Xóa voucher #" + voucherId + " (" + code + ")",
                    null
            );
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            throw new RuntimeException(
                    "Voucher đã được áp dụng trong đơn hàng, không thể xoá. Vui lòng chuyển trạng thái sang Ngưng dùng.");
        }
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
    public List<VoucherResponse> getAvailableVouchersForUser(String email) {
        Account account = accountRepository.findByEmail(email).orElse(null);
        if (account == null) {
            return Collections.emptyList();
        }

        LocalDateTime now = LocalDateTime.now();
        List<Voucher> allVouchers = voucherRepository.findAll();

        return allVouchers.stream()
                .filter(v -> "active".equalsIgnoreCase(v.getStatus()))
                .filter(v -> v.getStartDate() == null || !now.isBefore(v.getStartDate()))
                .filter(v -> v.getEndDate() == null || !now.isAfter(v.getEndDate()))
                .filter(v -> v.getUsageLimit() == null || v.getUsedCount() < v.getUsageLimit())
                .filter(v -> {
                    java.util.List<com.velaro.velaro_backend.entity.UserVoucher> uvList =
                            userVoucherRepository.findByAccountAccountIdAndVoucherVoucherId(account.getAccountId(), v.getVoucherId());
                    if ("targeted".equalsIgnoreCase(v.getScope())) {
                        // Voucher chỉ định riêng: chỉ hiện nếu user có UserVoucher status = "available"
                        return uvList.stream().anyMatch(uv -> "available".equalsIgnoreCase(uv.getStatus()));
                    } else {
                        // Voucher công khai: loại nếu user đã dùng rồi (tất cả records đều "used")
                        if (uvList.isEmpty()) return true;
                        return uvList.stream().noneMatch(uv -> "used".equalsIgnoreCase(uv.getStatus()));
                    }
                })
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public VoucherResponse getVoucherByCode(String code) {
        Voucher voucher = voucherRepository.findByVoucherCode(code)
                .orElseThrow(() -> new RuntimeException("Voucher is invalid or expired."));
        return mapToResponse(voucher);
    }

    @Override
    public BigDecimal calculateDiscountAndValidate(String voucherCode, String email, BigDecimal totalCartValue,
            int totalCartItems) {
        if (voucherCode == null || voucherCode.trim().isEmpty()) {
            return BigDecimal.ZERO;
        }

        Voucher voucher = voucherRepository.findByVoucherCode(voucherCode)
                .orElseThrow(() -> new RuntimeException("Voucher is invalid or expired."));

        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        // Validations
        if (!"active".equalsIgnoreCase(voucher.getStatus())) {
            throw new RuntimeException("Mã giảm giá này hiện không hoạt động.");
        }

        LocalDateTime now = LocalDateTime.now();
        if (voucher.getStartDate() != null && now.isBefore(voucher.getStartDate())) {
            throw new RuntimeException("Mã giảm giá này chưa đến thời gian sử dụng.");
        }
        if (voucher.getEndDate() != null && now.isAfter(voucher.getEndDate())) {
            throw new RuntimeException("Mã giảm giá này đã hết hạn sử dụng.");
        }

        if (voucher.getUsageLimit() != null && voucher.getUsedCount() >= voucher.getUsageLimit()) {
            throw new RuntimeException("Mã giảm giá này đã hết lượt sử dụng.");
        }

        if (voucher.getMinOrderValue() != null && totalCartValue.compareTo(voucher.getMinOrderValue()) < 0) {
            throw new RuntimeException(
                    "Đơn hàng chưa đạt giá trị tối thiểu (" + voucher.getMinOrderValue() + "đ) để áp dụng mã này.");
        }

        if (voucher.getMinItemQuantity() != null && voucher.getMinItemQuantity() > 1
                && totalCartItems < voucher.getMinItemQuantity()) {
            throw new RuntimeException(
                    "Đơn hàng cần có ít nhất " + voucher.getMinItemQuantity() + " sản phẩm để áp dụng mã này.");
        }

        // Nếu voucher là targeted, bắt buộc phải có UserVoucher available cho account này
        java.util.List<com.velaro.velaro_backend.entity.UserVoucher> uvList =
                userVoucherRepository.findByAccountAccountIdAndVoucherVoucherId(account.getAccountId(), voucher.getVoucherId());
        if ("targeted".equalsIgnoreCase(voucher.getScope())) {
            boolean eligible = uvList.stream().anyMatch(uv -> "available".equalsIgnoreCase(uv.getStatus()));
            if (!eligible) {
                throw new RuntimeException("Mã giảm giá này không áp dụng cho tài khoản của bạn.");
            }
        }

        // Check if user has already used this voucher
        boolean alreadyUsed = uvList.stream().anyMatch(uv -> "used".equalsIgnoreCase(uv.getStatus()));
        if (alreadyUsed) {
            throw new RuntimeException("Bạn đã sử dụng mã giảm giá này rồi.");
        }

        // calculate discount
        BigDecimal discount = BigDecimal.ZERO;
        String type = voucher.getDiscountType() != null ? voucher.getDiscountType().trim().toLowerCase() : "";

        if (type.contains("percent") || type.contains("%") || type.contains("phần trăm") || type.contains("phan tram")) {
            if (voucher.getDiscountValue() != null) {
                BigDecimal percentage = voucher.getDiscountValue().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
                discount = totalCartValue.multiply(percentage);
                if (voucher.getMaxDiscount() != null && discount.compareTo(voucher.getMaxDiscount()) > 0) {
                    discount = voucher.getMaxDiscount();
                }
            }
        } else {
            // Fixed / Cố định / Amount or any fixed value
            if (voucher.getDiscountValue() != null) {
                discount = voucher.getDiscountValue();
            }
        }

        return discount.min(totalCartValue); // Discount cannot exceed total cart value
    }

    private void mapToEntity(VoucherRequest dto, Voucher entity) {
        entity.setVoucherCode(dto.getVoucherCode());
        entity.setVoucherName(dto.getVoucherName());
        entity.setDiscountType(dto.getDiscountType());
        entity.setDiscountValue(dto.getDiscountValue());
        entity.setMinOrderValue(dto.getMinOrderValue());
        entity.setMinItemQuantity(dto.getMinItemQuantity() != null ? dto.getMinItemQuantity() : 1);
        entity.setMaxDiscount(dto.getMaxDiscount());
        entity.setStartDate(dto.getStartDate());
        entity.setEndDate(dto.getEndDate());
        entity.setUsageLimit(dto.getUsageLimit());
        entity.setScope(dto.getScope() != null ? dto.getScope() : "public");
        if (dto.getStatus() != null) {
            entity.setStatus(dto.getStatus());
        }

        if ("Expired".equalsIgnoreCase(entity.getStatus()) && entity.getEndDate() != null
                && LocalDateTime.now().isBefore(entity.getEndDate())) {
            entity.setStatus("active");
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
        res.setMinItemQuantity(entity.getMinItemQuantity());
        res.setMaxDiscount(entity.getMaxDiscount());
        res.setStartDate(entity.getStartDate());
        res.setEndDate(entity.getEndDate());
        res.setUsageLimit(entity.getUsageLimit());
        res.setUsedCount(entity.getUsedCount());
        res.setStatus(entity.getStatus());
        res.setScope(entity.getScope());
        return res;
    }

    @Override
    public java.util.Map<String, Object> previewVoucher(String voucherCode, String email, BigDecimal totalCartValue,
            int totalCartItems) {
        BigDecimal discount = calculateDiscountAndValidate(voucherCode, email, totalCartValue, totalCartItems);
        Voucher voucher = voucherRepository.findByVoucherCode(voucherCode.trim().toUpperCase())
                .orElseThrow(() -> new RuntimeException("Voucher is invalid or expired."));

        java.util.Map<String, Object> result = new java.util.HashMap<>();
        result.put("voucherCode", voucher.getVoucherCode());
        result.put("voucherName", voucher.getVoucherName());
        result.put("discount", discount);
        return result;
    }
}