package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.config.VnPayConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class VnPayService {

    private final VnPayConfig vnPayConfig;

    public String createPaymentUrl(String orderCode, Long amount, String orderInfo, String clientReturnUrl, String ipAddress) {
        String vnp_Version = "2.1.0";
        String vnp_Command = "pay";
        String vnp_TmnCode = vnPayConfig.getVnpTmnCode();
        String vnp_HashSecret = vnPayConfig.getVnpHashSecret();
        String vnp_PayUrl = vnPayConfig.getVnpPayUrl();

        if (vnp_HashSecret == null || vnp_HashSecret.isBlank()) {
            throw new IllegalStateException("VNPAY_HASH_SECRET chưa được cấu hình");
        }

        String returnUrl = vnPayConfig.getVnpReturnUrl();
        if (clientReturnUrl != null) {
            String trimmedUrl = clientReturnUrl.trim();
            if (trimmedUrl.startsWith("http://") || trimmedUrl.startsWith("https://")) {
                returnUrl = trimmedUrl;
            }
        }

        long vnpAmount = amount * 100L;
        String vnp_IpAddr = normalizeIpAddress(ipAddress);
        String vnp_TxnRef = orderCode + "-" + System.currentTimeMillis();

        Map<String, String> vnp_Params = new HashMap<>();
        vnp_Params.put("vnp_Version", vnp_Version);
        vnp_Params.put("vnp_Command", vnp_Command);
        vnp_Params.put("vnp_TmnCode", vnp_TmnCode);
        vnp_Params.put("vnp_Amount", String.valueOf(vnpAmount));
        vnp_Params.put("vnp_CurrCode", "VND");
        vnp_Params.put("vnp_TxnRef", vnp_TxnRef);
        vnp_Params.put("vnp_OrderInfo", orderInfo != null && !orderInfo.isEmpty() ? orderInfo : ("Thanh toan don hang " + orderCode));
        vnp_Params.put("vnp_OrderType", "other");
        vnp_Params.put("vnp_Locale", "vn");
        vnp_Params.put("vnp_ReturnUrl", returnUrl);
        vnp_Params.put("vnp_IpAddr", vnp_IpAddr);

        TimeZone vietnamTz = TimeZone.getTimeZone("Asia/Ho_Chi_Minh");
        Calendar cld = Calendar.getInstance(vietnamTz);
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        formatter.setTimeZone(vietnamTz);
        String vnp_CreateDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_CreateDate", vnp_CreateDate);

        List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
        Collections.sort(fieldNames);

        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = vnp_Params.get(fieldName);
            if ((fieldValue != null) && (fieldValue.length() > 0)) {
                try {
                    hashData.append(fieldName);
                    hashData.append('=');
                    hashData.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));

                    query.append(URLEncoder.encode(fieldName, StandardCharsets.US_ASCII.toString()));
                    query.append('=');
                    query.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));
                } catch (Exception e) {
                    log.error("Error encoding VNPay parameter: {}", fieldName, e);
                }

                if (itr.hasNext()) {
                    query.append('&');
                    hashData.append('&');
                }
            }
        }

        String queryUrl = query.toString();
        String vnp_SecureHash = VnPayConfig.hmacSHA512(vnp_HashSecret, hashData.toString());
        queryUrl += "&vnp_SecureHash=" + vnp_SecureHash;

        String paymentUrl = vnp_PayUrl + "?" + queryUrl;
        log.info("Generated VNPay Payment URL for order {} (txnRef={}): {}", orderCode, vnp_TxnRef, paymentUrl);
        return paymentUrl;
    }

    private String normalizeIpAddress(String ipAddress) {
        if (ipAddress == null || ipAddress.isBlank()) {
            return "127.0.0.1";
        }
        String firstIp = ipAddress.split(",")[0].trim();
        if (firstIp.isEmpty() || "0:0:0:0:0:0:0:1".equals(firstIp) || "::1".equals(firstIp)) {
            return "127.0.0.1";
        }
        return firstIp;
    }

    public boolean verifySignature(Map<String, String> vnp_Params) {
        String vnp_SecureHash = vnp_Params.get("vnp_SecureHash");
        if (vnp_SecureHash == null || vnp_SecureHash.isEmpty()) {
            return false;
        }

        Map<String, String> fields = new HashMap<>(vnp_Params);
        fields.remove("vnp_SecureHash");
        fields.remove("vnp_SecureHashType");

        String hashData = VnPayConfig.hashAllFields(fields);
        String calculatedHash = VnPayConfig.hmacSHA512(vnPayConfig.getVnpHashSecret(), hashData);

        return calculatedHash.equalsIgnoreCase(vnp_SecureHash);
    }
}
