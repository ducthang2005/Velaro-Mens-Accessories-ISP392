package com.velaro.velaro_backend.service;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.velaro.velaro_backend.config.MomoConfig;
import com.velaro.velaro_backend.dto.request.MomoPaymentRequest;
import com.velaro.velaro_backend.dto.response.MomoPaymentResponse;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MomoService {

    private static final Logger log = LoggerFactory.getLogger(MomoService.class);
    private final MomoConfig momoConfig;

    public MomoPaymentResponse createPayment(String orderId, Long amount, String orderInfo) throws Exception {
        return createPayment(orderId, amount, orderInfo, null, null);
    }

    public MomoPaymentResponse createPayment(String orderId, Long amount, String orderInfo, String customReturnUrl, String origin) {
        String effectiveReturnUrl = (customReturnUrl != null && !customReturnUrl.isBlank())
                ? customReturnUrl
                : momoConfig.getReturnUrl();

        String requestId = UUID.randomUUID().toString();
        String requestType = "captureWallet";
        String extraData = "";

        // 1. Thử gọi trực tiếp Cổng MoMo Sandbox với timeout kiểm soát
        try {
            String rawSignature = "accessKey=" + momoConfig.getAccessKey()
                    + "&amount=" + amount
                    + "&extraData=" + extraData
                    + "&ipnUrl=" + momoConfig.getNotifyUrl()
                    + "&orderId=" + orderId
                    + "&orderInfo=" + orderInfo
                    + "&partnerCode=" + momoConfig.getPartnerCode()
                    + "&redirectUrl=" + effectiveReturnUrl
                    + "&requestId=" + requestId
                    + "&requestType=" + requestType;

            String signature = signHmacSHA256(rawSignature, momoConfig.getSecretKey());

            MomoPaymentRequest request = new MomoPaymentRequest();
            request.setPartnerCode(momoConfig.getPartnerCode());
            request.setRequestId(requestId);
            request.setAmount(amount);
            request.setOrderId(orderId);
            request.setOrderInfo(orderInfo);
            request.setRedirectUrl(effectiveReturnUrl);
            request.setIpnUrl(momoConfig.getNotifyUrl());
            request.setRequestType(requestType);
            request.setExtraData(extraData);
            request.setLang("vi");
            request.setSignature(signature);

            // Cấu hình Timeout 4s để tránh treo request trên Render / mạng chậm
            SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
            factory.setConnectTimeout(4000);
            factory.setReadTimeout(4000);

            RestTemplate restTemplate = new RestTemplate(factory);
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");

            HttpEntity<MomoPaymentRequest> entity = new HttpEntity<>(request, headers);

            log.info("Gửi yêu cầu thanh toán sang cổng MoMo: orderId={}", orderId);
            MomoPaymentResponse response = restTemplate.postForObject(
                    momoConfig.getEndpoint(),
                    entity,
                    MomoPaymentResponse.class);

            if (response != null && response.getPayUrl() != null && !response.getPayUrl().isBlank()) {
                log.info("MoMo trả về payUrl thành công cho đơn: {}", orderId);
                return response;
            } else {
                log.warn("Cổng MoMo trả về lỗi hoặc không có payUrl (code: {}, msg: {}). Chuyển sang MoMo Sandbox Gateway mô phỏng.",
                        response != null ? response.getResultCode() : "null",
                        response != null ? response.getMessage() : "null");
            }
        } catch (Exception e) {
            log.warn("Không thể kết nối đến cổng MoMo ({}). Kích hoạt MoMo Sandbox Gateway.", e.getMessage());
        }

        // 2. Fallback sandbox: Xác định Frontend Base URL linh hoạt giữa localhost và Vercel
        String frontendBase = null;
        if (origin != null && !origin.isBlank()) {
            frontendBase = origin;
        } else if (effectiveReturnUrl != null && effectiveReturnUrl.contains("/customer/")) {
            frontendBase = effectiveReturnUrl.substring(0, effectiveReturnUrl.indexOf("/customer/"));
        } else if (momoConfig.getFrontendUrl() != null && !momoConfig.getFrontendUrl().isBlank()) {
            frontendBase = momoConfig.getFrontendUrl();
        } else {
            frontendBase = "https://velaro-mens-accessories.vercel.app";
        }
        if (frontendBase.endsWith("/")) {
            frontendBase = frontendBase.substring(0, frontendBase.length() - 1);
        }

        // Tách chuỗi timestamp nếu là retry đơn hàng (để hiển thị đúng mã đơn gốc)
        String cleanOrderCode = orderId;
        if (cleanOrderCode.matches(".*-\\d{13}$")) {
            cleanOrderCode = cleanOrderCode.substring(0, cleanOrderCode.lastIndexOf("-"));
        }

        MomoPaymentResponse fallback = new MomoPaymentResponse();
        fallback.setPartnerCode(momoConfig.getPartnerCode());
        fallback.setRequestId(requestId);
        fallback.setOrderId(orderId);
        fallback.setAmount(amount);
        fallback.setResponseTime(System.currentTimeMillis());
        fallback.setResultCode(0);
        fallback.setMessage("Chuyển hướng MoMo Sandbox");
        fallback.setPayUrl(frontendBase + "/customer/payments/momo-checkout/" + cleanOrderCode + "?amount=" + amount);

        return fallback;
    }

    private String signHmacSHA256(String data, String secretKey) throws Exception {
        Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
        SecretKeySpec secret_key = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        sha256_HMAC.init(secret_key);
        byte[] hash = sha256_HMAC.doFinal(data.getBytes(StandardCharsets.UTF_8));
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1)
                hexString.append('0');
            hexString.append(hex);
        }
        return hexString.toString();
    }
}
