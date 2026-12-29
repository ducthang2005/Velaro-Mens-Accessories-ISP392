package com.velaro.velaro_backend.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.web.client.RestTemplate;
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

    @Test
    void filterSuggestionsByProvince_shouldDropOtherProvincesAndKeepSameProvince() {
        var provDongNai = service.resolveProvince("75", "Tỉnh Đồng Nai");
        var wardBinhLong = service.resolveWard(provDongNai, "25326", "Phường Bình Long");
        assertNotNull(provDongNai);
        assertNotNull(wardBinhLong);

        AddressSuggestionResponse hanoi = service.parseArcGisSuggestion(
                "7 Đường Hưng Thịnh, An Khánh, Hà Nội, VNM",
                "mk-hn",
                provDongNai,
                wardBinhLong,
                provDongNai.name(),
                wardBinhLong.name()
        );
        AddressSuggestionResponse sameProvOtherWard = AddressSuggestionResponse.builder()
                .primaryText("Đường Lê Duẩn")
                .detailAddress("Đường Lê Duẩn")
                .fullText("Đường Lê Duẩn, Phường Trấn Biên, Đồng Nai, VNM")
                .inSelectedArea(false)
                .detectedProvince(provDongNai.name())
                .detectedProvinceId(provDongNai.id())
                .detectedWard("Phường Trấn Biên")
                .build();
        AddressSuggestionResponse sameWard = AddressSuggestionResponse.builder()
                .primaryText("Khu phố Hưng Thịnh")
                .detailAddress("Khu phố Hưng Thịnh")
                .fullText("Khu phố Hưng Thịnh, Phường Bình Long, Đồng Nai, VNM")
                .inSelectedArea(true)
                .detectedProvince(provDongNai.name())
                .detectedProvinceId(provDongNai.id())
                .detectedWard(wardBinhLong.name())
                .detectedWardCode(wardBinhLong.code())
                .build();

        List<AddressSuggestionResponse> filtered = service.filterSuggestionsByProvince(
                List.of(hanoi, sameProvOtherWard, sameWard),
                provDongNai,
                provDongNai.name()
        );

        assertEquals(2, filtered.size());
        assertTrue(filtered.stream().allMatch(s -> provDongNai.id().equals(s.getDetectedProvinceId())));
    }

    @Test
    void stripAndTokens_shouldHandleMicroResidentialPrefixes() {
        assertEquals(
                List.of("hung", "thinh"),
                AddressVerificationServiceImpl.extractCoreTokens("Tổ 7 khu phố hưng thịnh")
        );
        assertTrue(AddressVerificationServiceImpl.isMicroResidentialAddress("Tổ 7 khu phố hưng thịnh"));
        assertFalse(AddressVerificationServiceImpl.isMicroResidentialAddress("123"));
        assertFalse(AddressVerificationServiceImpl.isMicroResidentialAddress("101 Nguyễn Chí Thanh"));
    }

    @Test
    void buildLegacyAdminQuery_shouldIncludeOldDistrictAndProvinceForMerged2025Ward() {
        var provDongNai = service.resolveProvince("75", "Tỉnh Đồng Nai");
        var wardBinhLong = service.resolveWard(provDongNai, "25326", "Phường Bình Long");
        assertNotNull(provDongNai);
        assertNotNull(wardBinhLong);

        String legacyQuery = service.buildLegacyAdminQuery("khu phố hưng thịnh", wardBinhLong, provDongNai.name());
        assertNotNull(legacyQuery);
        assertTrue(legacyQuery.contains("Thị xã Bình Long"), "Legacy query should include old district name");
        assertTrue(legacyQuery.contains("Bình Phước"), "Legacy query should include old province name");
    }

    @Test
    void verifyAddress_microResidentialShouldAutoAcceptOnNotFoundButStillRejectMismatch() {
        ObjectMapper mapper = new ObjectMapper();
        AddressVerificationServiceImpl stubService = new AddressVerificationServiceImpl() {
            @Override
            JsonNode searchNominatim(String q) {
                return mapper.createArrayNode();
            }
        };
        stubService.loadAdminDataset();

        // Case A: Địa chỉ dân cư vi mô không mâu thuẫn -> MATCH (MICRO_ADDRESS_LOCAL)
        AddressVerifyResponse microRes = stubService.verifyAddress(AddressVerifyRequest.builder()
                .provinceId("75")
                .provinceName("Tỉnh Đồng Nai")
                .wardCode("25326")
                .wardName("Phường Bình Long")
                .detailAddress("Tổ 7 khu phố hưng thịnh")
                .build());
        assertEquals("MATCH", microRes.getStatus());
        assertTrue(microRes.isValid());
        assertEquals("MICRO_ADDRESS_LOCAL", microRes.getSource());

        // Case B: Ghi nhầm phường khác -> vẫn bị Layer 1 bắt MISMATCH
        AddressVerifyResponse mismatchRes = stubService.verifyAddress(AddressVerifyRequest.builder()
                .provinceId("75")
                .provinceName("Tỉnh Đồng Nai")
                .wardCode("25326")
                .wardName("Phường Bình Long")
                .detailAddress("Tổ 7 khu phố hưng thịnh, Phường Bến Thành")
                .build());
        assertEquals("MISMATCH", mismatchRes.getStatus());
        assertFalse(mismatchRes.isValid());
        assertEquals("LOCAL_RULE", mismatchRes.getSource());

        // Case C: Chỉ nhập số nhà -> vẫn trả NOT_FOUND
        AddressVerifyResponse houseOnlyRes = stubService.verifyAddress(AddressVerifyRequest.builder()
                .provinceId("75")
                .provinceName("Tỉnh Đồng Nai")
                .wardCode("25326")
                .wardName("Phường Bình Long")
                .detailAddress("123")
                .build());
        assertEquals("NOT_FOUND", houseOnlyRes.getStatus());
        assertFalse(houseOnlyRes.isValid());
    }

    @Test
    void parseGoongPrediction_shouldMap2025CompoundAndPrefixMagicKey() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        JsonNode prediction = mapper.readTree("""
                {
                  "description": "Khu phố Hưng Thịnh, Phường Bình Long, Đồng Nai",
                  "place_id": "pl_123",
                  "structured_formatting": {
                    "main_text": "Khu phố Hưng Thịnh",
                    "secondary_text": "Phường Bình Long, Đồng Nai"
                  },
                  "compound": {
                    "commune": "Bình Long",
                    "province": "Đồng Nai"
                  },
                  "deprecated_compound": {
                    "commune": "Hưng Chiến",
                    "district": "Thị xã Bình Long",
                    "province": "Bình Phước"
                  }
                }
                """);

        var provDongNai = service.resolveProvince("75", "Tỉnh Đồng Nai");
        var wardBinhLong = service.resolveWard(provDongNai, "25326", "Phường Bình Long");

        AddressSuggestionResponse parsed = service.parseGoongPrediction(
                prediction, provDongNai, wardBinhLong, provDongNai.name(), wardBinhLong.name()
        );
        assertNotNull(parsed);
        assertEquals("goong:pl_123", parsed.getMagicKey());
        assertEquals("Khu phố Hưng Thịnh", parsed.getDetailAddress());
        assertTrue(parsed.isInSelectedArea());
        assertEquals("Tỉnh Đồng Nai", parsed.getDetectedProvince());
        assertEquals("Phường Bình Long", parsed.getDetectedWard());
    }

    @Test
    void verifyAddress_goongPlaceDetail_shouldMatchAndDetectMismatch() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        JsonNode inAreaResult = mapper.readTree("""
                {
                  "formatted_address": "Đường Nguyễn Huệ, Phường Bình Long, Đồng Nai",
                  "geometry": { "location": { "lat": 11.65, "lng": 106.61 } },
                  "compound": { "commune": "Bình Long", "province": "Đồng Nai" }
                }
                """);
        JsonNode otherWardResult = mapper.readTree("""
                {
                  "formatted_address": "Lê Lợi, Phường Bến Thành, Hồ Chí Minh",
                  "geometry": { "location": { "lat": 10.77, "lng": 106.69 } },
                  "compound": { "commune": "Bến Thành", "province": "Hồ Chí Minh" }
                }
                """);

        AddressVerificationServiceImpl stubService = new AddressVerificationServiceImpl() {
            @Override
            JsonNode fetchGoongPlaceDetail(String placeId) {
                return "ok".equals(placeId) ? inAreaResult : otherWardResult;
            }
        };
        stubService.configureGoong("secret-key", "https://rsapi.goong.io");
        stubService.loadAdminDataset();

        AddressVerifyResponse matchRes = stubService.verifyAddress(AddressVerifyRequest.builder()
                .provinceId("75")
                .provinceName("Tỉnh Đồng Nai")
                .wardCode("25326")
                .wardName("Phường Bình Long")
                .detailAddress("Đường Nguyễn Huệ")
                .magicKey("goong:ok")
                .build());
        assertEquals("MATCH", matchRes.getStatus());
        assertTrue(matchRes.isValid());
        assertEquals("GOONG_PLACE_DETAIL", matchRes.getSource());

        AddressVerifyResponse mismatchRes = stubService.verifyAddress(AddressVerifyRequest.builder()
                .provinceId("75")
                .provinceName("Tỉnh Đồng Nai")
                .wardCode("25326")
                .wardName("Phường Bình Long")
                .detailAddress("Lê Lợi")
                .magicKey("goong:wrong")
                .build());
        assertEquals("MISMATCH", mismatchRes.getStatus());
        assertFalse(mismatchRes.isValid());
        assertEquals("GOONG_PLACE_DETAIL", mismatchRes.getSource());
        assertEquals("Phường Bến Thành", mismatchRes.getDetectedWard());
    }

    @Test
    void verifyAddress_goongGeocode_shouldMatchAndDetectMismatch() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        JsonNode matchArray = mapper.readTree("""
                [
                  {
                    "name": "Đường Nguyễn Huệ",
                    "formatted_address": "Đường Nguyễn Huệ, Phường Bình Long, Đồng Nai",
                    "geometry": { "location": { "lat": 11.65, "lng": 106.61 } },
                    "compound": { "commune": "Bình Long", "province": "Đồng Nai" }
                  }
                ]
                """);
        JsonNode mismatchArray = mapper.readTree("""
                [
                  {
                    "name": "Đường Lê Duẩn",
                    "formatted_address": "Đường Lê Duẩn, Phường Bến Thành, Hồ Chí Minh",
                    "geometry": { "location": { "lat": 10.78, "lng": 106.69 } },
                    "compound": { "commune": "Bến Thành", "province": "Hồ Chí Minh" }
                  }
                ]
                """);

        AddressVerificationServiceImpl stubService = new AddressVerificationServiceImpl() {
            @Override
            JsonNode searchGoongGeocode(String address, RestTemplate rt) {
                if (address.contains("Nguyễn Huệ")) {
                    return matchArray;
                }
                if (address.contains("Lê Duẩn") && !address.contains("Phường Bình Long")) {
                    return mismatchArray;
                }
                return mapper.createArrayNode();
            }

            @Override
            JsonNode searchNominatim(String q) {
                return mapper.createArrayNode();
            }
        };
        stubService.configureGoong("secret-key", "https://rsapi.goong.io");
        stubService.loadAdminDataset();

        AddressVerifyResponse matchRes = stubService.verifyAddress(AddressVerifyRequest.builder()
                .provinceId("75")
                .provinceName("Tỉnh Đồng Nai")
                .wardCode("25326")
                .wardName("Phường Bình Long")
                .detailAddress("12 Nguyễn Huệ")
                .build());
        assertEquals("MATCH", matchRes.getStatus());
        assertEquals("GOONG", matchRes.getSource());

        AddressVerifyResponse mismatchRes = stubService.verifyAddress(AddressVerifyRequest.builder()
                .provinceId("75")
                .provinceName("Tỉnh Đồng Nai")
                .wardCode("25326")
                .wardName("Phường Bình Long")
                .detailAddress("15 Lê Duẩn")
                .build());
        assertEquals("MISMATCH", mismatchRes.getStatus());
        assertEquals("GOONG", mismatchRes.getSource());
        assertEquals("Phường Bến Thành", mismatchRes.getDetectedWard());
    }

    @Test
    void verifyAddress_goongErrorOrDisabled_shouldFallbackCleanly() {
        ObjectMapper mapper = new ObjectMapper();
        AddressVerificationServiceImpl stubService = new AddressVerificationServiceImpl() {
            @Override
            JsonNode searchGoongGeocode(String address, RestTemplate rt) {
                return null; // Simulate Goong error / 429
            }

            @Override
            JsonNode searchNominatim(String q) {
                return mapper.createArrayNode();
            }
        };
        stubService.configureGoong("secret-key", "https://rsapi.goong.io");
        stubService.loadAdminDataset();

        AddressVerifyResponse res = stubService.verifyAddress(AddressVerifyRequest.builder()
                .provinceId("75")
                .provinceName("Tỉnh Đồng Nai")
                .wardCode("25326")
                .wardName("Phường Bình Long")
                .detailAddress("Tổ 7 khu phố hưng thịnh")
                .build());
        assertEquals("MATCH", res.getStatus());
        assertTrue(res.isValid());
        assertEquals("MICRO_ADDRESS_LOCAL", res.getSource());

        // Khi chưa cấu hình GOONG_API_KEY
        stubService.configureGoong("", "https://rsapi.goong.io");
        assertFalse(stubService.isGoongEnabled());
        AddressVerifyResponse disabledRes = stubService.verifyAddress(AddressVerifyRequest.builder()
                .provinceId("75")
                .provinceName("Tỉnh Đồng Nai")
                .wardCode("25326")
                .wardName("Phường Bình Long")
                .detailAddress("Tổ 7 khu phố hưng thịnh")
                .build());
        assertEquals("MATCH", disabledRes.getStatus());
        assertEquals("MICRO_ADDRESS_LOCAL", disabledRes.getSource());
    }

    @Test
    void sanitizeLogError_shouldMaskApiKey() {
        String sanitized = AddressVerificationServiceImpl.sanitizeLogError(
                new RuntimeException("GET https://rsapi.goong.io/v2/geocode?address=abc&api_key=SECRET_KEY_999 failed"),
                "SECRET_KEY_999"
        );
        assertFalse(sanitized.contains("SECRET_KEY_999"));
        assertTrue(sanitized.contains("api_key=***"));
    }
}
