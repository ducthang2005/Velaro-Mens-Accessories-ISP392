package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class MomoPaymentRequest {
    private String partnerCode;
    private String requestId;
    private Long amount;
    private String orderId;
    private String orderInfo;
    private String redirectUrl;
    private String ipnUrl;
    private String requestType;
    private String extraData;
    private String lang = "vi";
    private String signature;
}
