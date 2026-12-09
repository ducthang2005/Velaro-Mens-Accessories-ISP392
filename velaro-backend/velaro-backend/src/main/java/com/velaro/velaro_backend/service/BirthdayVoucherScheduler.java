package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.dto.request.VoucherRequest;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.UserVoucher;
import com.velaro.velaro_backend.entity.Voucher;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.UserVoucherRepository;
import com.velaro.velaro_backend.repository.VoucherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class BirthdayVoucherScheduler {

    private final AccountRepository accountRepository;
    private final VoucherService voucherService;
    private final VoucherRepository voucherRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final NotificationDispatchService notificationDispatchService;

    private static final int DISCOUNT_PERCENT = 5;
    private static final int VALID_DAYS = 7;
    
    @org.springframework.beans.factory.annotation.Value("${app.frontend-url:https://velaro-mens-accessories.vercel.app}")
    private String frontendUrl;

    // Chạy mỗi ngày lúc 8:00 sáng
    @Scheduled(cron = "0 0 8 * * *")
    public void sendBirthdayVouchers() {
        LocalDate today = LocalDate.now();
        List<Account> allAccounts = accountRepository.findAll();

        for (Account account : allAccounts) {
            if (account.getDateOfBirth() == null) continue;
            if (!"customer".equalsIgnoreCase(account.getRole())) continue;
            if (!"active".equalsIgnoreCase(account.getStatus())) continue;

            LocalDate dob = account.getDateOfBirth();
            boolean isBirthdayToday = dob.getMonthValue() == today.getMonthValue()
                    && dob.getDayOfMonth() == today.getDayOfMonth();

            if (!isBirthdayToday) continue;

            String voucherCode = "HBD" + account.getAccountId() + "-" + today.getYear();

            // Tránh gửi trùng nếu đã tạo voucher sinh nhật năm nay cho account này
            if (voucherRepository.findByVoucherCode(voucherCode).isPresent()) continue;

            try {
                VoucherRequest request = new VoucherRequest();
                request.setVoucherCode(voucherCode);
                request.setVoucherName("Quà sinh nhật - " + account.getFullName());
                request.setDiscountType("percentage");
                request.setDiscountValue(BigDecimal.valueOf(DISCOUNT_PERCENT));
                request.setMinOrderValue(BigDecimal.ZERO);
                request.setMaxDiscount(null);
                request.setStartDate(LocalDateTime.now());
                request.setEndDate(LocalDateTime.now().plusDays(VALID_DAYS));
                request.setUsageLimit(1);
                request.setStatus("active");
                request.setScope("targeted"); // chỉ định riêng cho đúng account sinh nhật

                voucherService.createVoucher(request);

                // Lấy lại voucher vừa tạo để gắn UserVoucher (đảm bảo chỉ account này dùng được)
                Voucher createdVoucher = voucherRepository.findByVoucherCode(voucherCode)
                        .orElseThrow(() -> new RuntimeException("Không tìm thấy voucher vừa tạo: " + voucherCode));

                UserVoucher userVoucher = new UserVoucher();
                userVoucher.setAccount(account);
                userVoucher.setVoucher(createdVoucher);
                userVoucher.setStatus("available");
                userVoucherRepository.save(userVoucher);

                String expireDateStr = LocalDateTime.now().plusDays(VALID_DAYS)
                        .format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));

                notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                        .accountId(account.getAccountId())
                        .recipientEmail(account.getEmail())
                        .recipientName(account.getFullName())
                        .title("Chúc mừng sinh nhật! Tặng bạn voucher " + DISCOUNT_PERCENT + "%")
                        .message("Velaro chúc mừng sinh nhật bạn! Mã ưu đãi " + voucherCode + " giảm "
                                + DISCOUNT_PERCENT + "% (hạn đến " + expireDateStr + ") đã được thêm vào kho voucher.")
                        .type(NotificationType.BIRTHDAY_VOUCHER)
                        .category(NotificationCategory.PROMOTION.name())
                        .actionUrl("/customer/vouchers")
                        .referenceType("VOUCHER")
                        .referenceId(voucherCode)
                        .dedupKey("BIRTHDAY_VOUCHER:" + voucherCode)
                        .mandatory(false)
                        .sendInApp(true)
                        .sendEmail(true)
                        .emailSubject("[Velaro] 🎉 Chúc mừng sinh nhật - Quà tặng dành riêng cho bạn!")
                        .emailTemplateCode("BIRTHDAY_VOUCHER")
                        .emailTemplateParams(Map.of(
                                "customerName", account.getFullName() != null ? account.getFullName() : "Quý khách",
                                "voucherCode", voucherCode,
                                "discountPercent", DISCOUNT_PERCENT,
                                "expireDateStr", expireDateStr,
                                "frontendUrl", frontendUrl))
                        .build());
            } catch (Exception e) {
                System.err.println("Lỗi khi gửi voucher sinh nhật cho account " + account.getAccountId() + ": " + e.getMessage());
            }
        }
    }
}