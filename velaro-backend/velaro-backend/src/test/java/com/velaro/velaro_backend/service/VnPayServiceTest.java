package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.config.VnPayConfig;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class VnPayServiceTest {

    private VnPayConfig vnPayConfig;
    private VnPayService vnPayService;

    @BeforeEach
    void setUp() {
        vnPayConfig = new VnPayConfig();
        ReflectionTestUtils.setField(vnPayConfig, "vnpPayUrl", "https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html");
        ReflectionTestUtils.setField(vnPayConfig, "vnpTmnCode", "DG0G20QA");
        ReflectionTestUtils.setField(vnPayConfig, "vnpHashSecret", "WOARJAHXCMLBYGOZHDANEYMJRXOEDTYC");
        ReflectionTestUtils.setField(vnPayConfig, "vnpReturnUrl", "https://velaro-mens-accessories.vercel.app/customer/payments/return");
        vnPayService = new VnPayService(vnPayConfig);
    }

    @Test
    void createPaymentUrl_preservesLocalhost3000ReturnUrlAndGeneratesUniqueTxnRef() {
        String url = vnPayService.createPaymentUrl(
                "VLR-261211-8C79",
                1557950L,
                "Thanh toan don hang VLR-261211-8C79",
                "http://localhost:3000/customer/payments/return",
                "0:0:0:0:0:0:0:1"
        );

        Map<String, String> params = parseQueryParams(url);
        assertEquals("http://localhost:3000/customer/payments/return", params.get("vnp_ReturnUrl"));
        assertEquals("127.0.0.1", params.get("vnp_IpAddr"));
        assertTrue(params.get("vnp_TxnRef").matches("^VLR-261211-8C79-\\d{13}$"),
                "Expected 13-digit timestamp suffix in vnp_TxnRef, got: " + params.get("vnp_TxnRef"));
        assertTrue(vnPayService.verifySignature(params), "Generated vnp_SecureHash must verify cleanly");
    }

    @Test
    void createPaymentUrl_throwsWhenHashSecretMissing() {
        ReflectionTestUtils.setField(vnPayConfig, "vnpHashSecret", "  ");

        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> vnPayService.createPaymentUrl("VLR-261211-8C79", 100000L, "Test", "http://localhost:3000/customer/payments/return", "127.0.0.1")
        );
        assertTrue(ex.getMessage().contains("VNPAY_HASH_SECRET"));
    }

    private Map<String, String> parseQueryParams(String url) {
        Map<String, String> map = new HashMap<>();
        String query = URI.create(url).getRawQuery();
        for (String pair : query.split("&")) {
            int idx = pair.indexOf('=');
            String key = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.US_ASCII);
            String val = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.US_ASCII);
            map.put(key, val);
        }
        return map;
    }
}
