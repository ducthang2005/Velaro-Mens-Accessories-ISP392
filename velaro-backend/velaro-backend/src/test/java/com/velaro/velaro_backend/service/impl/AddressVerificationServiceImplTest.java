package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.AddressVerifyRequest;
import com.velaro.velaro_backend.dto.response.AddressSuggestionResponse;
import com.velaro.velaro_backend.dto.response.AddressVerifyResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

class AddressVerificationServiceImplTest {

    private AddressVerificationServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new AddressVerificationServiceImpl();
        service.loadAdminDataset();
    }

    @Test
    void normalizeAndDateRoad_shouldMatchSlashAndThangFormats() {
        String a = AddressVerificationServiceImpl.normalizeForCompare("454 - 456 đường 30/4");
        String b = AddressVerificationServiceImpl.normalizeForCompare("Đường 30 Tháng 4");
        assertTrue(a.contains("30 thang 4"));
        assertTrue(b.contains("30 thang 4"));

        List<String> tokens = AddressVerificationServiceImpl.extractCoreTokens("454 – 456 đường 30/4");
        assertEquals(List.of("30", "thang", "4"), tokens);
        assertTrue(AddressVerificationServiceImpl.isRelevantMatch(tokens, "Đường 30 Tháng 4"));
    }

    @Test
    void strictTokenFilter_shouldRejectPartialFalsePositives() {
        // Chùa Lam Sơn Tịnh Độ không được khớp nhầm sang Chùa Lam Sơn ở Lâm Đồng
        List<String> chuaTokens = AddressVerificationServiceImpl.extractCoreTokens("Chùa Lam Sơn Tịnh Độ");
        assertFalse(AddressVerificationServiceImpl.isRelevantMatch(chuaTokens, "Chùa Lam Sơn"));

        // 101 Nguyễn Chí Thanh không được khớp nhầm sang Nguyễn Trãi
        List<String> nctTokens = AddressVerificationServiceImpl.extractCoreTokens("101 Nguyễn Chí Thanh");
        assertFalse(AddressVerificationServiceImpl.isRelevantMatch(nctTokens, "Nguyễn Trãi"));

        // Đại học FPT phải khớp với Trường Đại học FPT Thành phố Hồ Chí Minh
        List<String> fptTokens = AddressVerificationServiceImpl.extractCoreTokens("Đại học FPT");
        assertTrue(AddressVerificationServiceImpl.isRelevantMatch(fptTokens, "Trường Đại học FPT Thành phố Hồ Chí Minh"));
    }

    @Test
    void layer1LocalRule_shouldDetectExplicitDifferentWardOrProvince() {
        AddressVerifyRequest req = AddressVerifyRequest.builder()
                .provinceId("79")
                .provinceName("Thành phố Hồ Chí Minh")
                .wardCode("26842")
                .wardName("Phường Tăng Nhơn Phú")
                .detailAddress("123 Lê Lợi, Phường Bến Thành")
                .build();

        AddressVerifyResponse res = service.verifyAddress(req);
        assertEquals("MISMATCH", res.getStatus());
        assertFalse(res.isValid());
        assertEquals("LOCAL_RULE", res.getSource());
        assertEquals("Phường Bến Thành", res.getDetectedWard());
    }

    @Test
    void layer1LocalRule_shouldAllowOldMergedWardNameInSameWard() {
        // Phường Tăng Nhơn Phú gộp từ Phường Hiệp Phú, Phường Tăng Nhơn Phú A...
        var prov = service.resolveProvince("79", "Thành phố Hồ Chí Minh");
        var ward = service.resolveWard(prov, "26842", "Phường Tăng Nhơn Phú");
        assertNotNull(prov);
        assertNotNull(ward);

        AddressVerifyResponse local = service.checkLocalAdminContradiction(
                "12 Đường Lê Văn Việt, Phường Hiệp Phú",
                prov,
                ward,
                prov.name(),
                ward.name()
        );
        assertNull(local, "Old merged ward name inside the same new ward should not trigger local contradiction");
    }

    @Test
    void parseArcGisSuggestion_shouldStripWardProvincePostcodeAndFlagArea() {
        var prov = service.resolveProvince("79", "Thành phố Hồ Chí Minh");
        var wardAnHoiTay = service.resolveWard(prov, "27118", "Phường An Hội Tây");
        assertNotNull(prov);
        assertNotNull(wardAnHoiTay);

        AddressSuggestionResponse inArea = service.parseArcGisSuggestion(
                "Chùa Linh Sơn Hải Hội, 13/81 Đường Số 44, Phường 14, An Hội Tây, Hồ Chí Minh, 71418, VNM",
                "mk1",
                prov,
                wardAnHoiTay,
                prov.name(),
                wardAnHoiTay.name()
        );
        assertNotNull(inArea);
        assertEquals("Chùa Linh Sơn Hải Hội", inArea.getPrimaryText());
        assertEquals("13/81 Đường Số 44", inArea.getSecondaryText());
        assertEquals("Chùa Linh Sơn Hải Hội, 13/81 Đường Số 44", inArea.getDetailAddress());
        assertTrue(inArea.isInSelectedArea());
        assertEquals("Phường An Hội Tây", inArea.getDetectedWard());

        AddressSuggestionResponse outArea = service.parseArcGisSuggestion(
                "258 Đường Nguyễn Văn Quá, Đông Hưng Thuận, Hồ Chí Minh, 71508, VNM",
                "mk2",
                prov,
                wardAnHoiTay,
                prov.name(),
                wardAnHoiTay.name()
        );
        assertNotNull(outArea);
        assertEquals("258 Đường Nguyễn Văn Quá", outArea.getDetailAddress());
        assertFalse(outArea.isInSelectedArea());
        assertEquals("Phường Đông Hưng Thuận", outArea.getDetectedWard());
    }

    @Test
    void lazyLoad_shouldDeferDatasetUntilFirstLookup() {
        AddressVerificationServiceImpl freshService = new AddressVerificationServiceImpl();
        assertFalse(freshService.isDatasetLoaded(), "Dataset must not be eagerly loaded on construction");

        var prov = freshService.resolveProvince("79", "Thành phố Hồ Chí Minh");
        assertTrue(freshService.isDatasetLoaded(), "Dataset must load on first lookup");
        assertNotNull(prov);
        assertEquals("79", prov.id());
    }

    @Test
    void lazyLoad_shouldBeThreadSafeUnderConcurrentCalls() throws Exception {
        AddressVerificationServiceImpl freshService = new AddressVerificationServiceImpl();
        int threadCount = 8;
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        CountDownLatch startGate = new CountDownLatch(1);
        List<Future<AddressVerificationServiceImpl.ProvinceEntry>> futures = new ArrayList<>();

        try {
            for (int i = 0; i < threadCount; i++) {
                futures.add(executor.submit(() -> {
                    startGate.await();
                    return freshService.resolveProvince("79", "Thành phố Hồ Chí Minh");
                }));
            }
            startGate.countDown();

            for (Future<AddressVerificationServiceImpl.ProvinceEntry> f : futures) {
                var prov = f.get(10, TimeUnit.SECONDS);
                assertNotNull(prov);
                assertEquals("79", prov.id());
            }
            assertTrue(freshService.isDatasetLoaded());
        } finally {
            executor.shutdownNow();
        }
    }
}
