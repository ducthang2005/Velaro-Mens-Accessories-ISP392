package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.config.MomoConfig;
import com.velaro.velaro_backend.dto.request.MomoPaymentRequest;
import com.velaro.velaro_backend.dto.response.MomoPaymentResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Service
public class MomoService {

    @Autowired
    private MomoConfig momoConfig;

    public MomoPaymentResponse createPayment(String orderId, Long amount, String orderInfo) throws Exception {
        String requestId = UUID.randomUUID().toString();
        String requestType = "payWithMethod";
        String extraData = "";

        // Tạo chuỗi raw signature theo đúng định dạng của MoMo
        String rawSignature = "accessKey=" + momoConfig.getAccessKey()
                + "&amount=" + amount
                + "&extraData=" + extraData
                + "&ipnUrl=" + momoConfig.getNotifyUrl()
                + "&orderId=" + orderId
                + "&orderInfo=" + orderInfo
                + "&partnerCode=" + momoConfig.getPartnerCode()
                + "&redirectUrl=" + momoConfig.getReturnUrl()
                + "&requestId=" + requestId
                + "&requestType=" + requestType;

        // Ký HMAC_SHA256
        String signature = signHmacSHA256(rawSignature, momoConfig.getSecretKey());

        // Tạo Request Object
        MomoPaymentRequest request = new MomoPaymentRequest();
        request.setPartnerCode(momoConfig.getPartnerCode());
        request.setRequestId(requestId);
        request.setAmount(amount);
        request.setOrderId(orderId);
        request.setOrderInfo(orderInfo);
        request.setRedirectUrl(momoConfig.getReturnUrl());
        request.setIpnUrl(momoConfig.getNotifyUrl());
        request.setRequestType(requestType);
        request.setExtraData(extraData);
        request.setLang("vi");
        request.setSignature(signature);

        // Gửi HTTP Request sang MoMo
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<MomoPaymentRequest> entity = new HttpEntity<>(request, headers);

        return restTemplate.postForObject(
                momoConfig.getEndpoint(),
                entity,
                MomoPaymentResponse.class);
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
