package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.VelaroBackendApplication;
import com.velaro.velaro_backend.dto.request.ExtendVoucherRequest;
import com.velaro.velaro_backend.dto.response.VoucherResponse;
import com.velaro.velaro_backend.entity.Voucher;
import com.velaro.velaro_backend.repository.VoucherRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = VelaroBackendApplication.class)
@ActiveProfiles("test")
@Transactional
class VoucherServiceExtendTest {

    @Autowired
    private VoucherService voucherService;

    @Autowired
    private VoucherRepository voucherRepository;

    private Voucher saveVoucher(String status, LocalDateTime endDate, Integer usageLimit, int usedCount) {
        Voucher v = new Voucher();
        v.setVoucherCode("TST-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        v.setVoucherName("Test Voucher");
        v.setDiscountType("percentage");
        v.setDiscountValue(BigDecimal.TEN);
        v.setMinOrderValue(BigDecimal.ZERO);
        v.setStartDate(LocalDateTime.now().minusDays(30));
        v.setEndDate(endDate);
        v.setUsageLimit(usageLimit);
        v.setUsedCount(usedCount);
        v.setStatus(status);
        v.setScope("public");
        return voucherRepository.save(v);
    }

    @Test
    void extendSingleExpiredVoucherReactivatesAndUpdatesEndDate() {
        Voucher expired = saveVoucher("Expired", LocalDateTime.now().minusDays(5), 50, 1);

        ExtendVoucherRequest req = new ExtendVoucherRequest();
        req.setExtendDays(60);

        VoucherResponse res = voucherService.extendVoucher(expired.getVoucherId(), req);
        assertEquals("active", res.getStatus());
        assertNotNull(res.getEndDate());
        assertTrue(res.getEndDate().isAfter(LocalDateTime.now().plusDays(59)));
    }

    @Test
    void extendVoucherRejectsPastEndDate() {
        Voucher expired = saveVoucher("Expired", LocalDateTime.now().minusDays(5), null, 0);

        ExtendVoucherRequest req = new ExtendVoucherRequest();
        req.setNewEndDate(LocalDateTime.now().minusDays(1));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> voucherService.extendVoucher(expired.getVoucherId(), req));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void extendAllExpiredVouchersSkipsInactiveAndExhausted() {
        Voucher expired1 = saveVoucher("Expired", LocalDateTime.now().minusDays(10), 100, 10);
        Voucher overdueActive = saveVoucher("active", LocalDateTime.now().minusHours(2), null, 0);
        Voucher manualInactive = saveVoucher("inactive", LocalDateTime.now().minusDays(10), null, 0);
        Voucher exhausted = saveVoucher("Expired", LocalDateTime.now().minusDays(3), 5, 5);

        ExtendVoucherRequest req = new ExtendVoucherRequest();
        req.setExtendDays(90);

        int extendedCount = voucherService.extendAllExpiredVouchers(req);
        assertEquals(2, extendedCount);

        assertEquals("active", voucherRepository.findById(expired1.getVoucherId()).orElseThrow().getStatus());
        assertEquals("active", voucherRepository.findById(overdueActive.getVoucherId()).orElseThrow().getStatus());
        assertEquals("inactive", voucherRepository.findById(manualInactive.getVoucherId()).orElseThrow().getStatus());
        assertEquals("Expired", voucherRepository.findById(exhausted.getVoucherId()).orElseThrow().getStatus());
    }
}
