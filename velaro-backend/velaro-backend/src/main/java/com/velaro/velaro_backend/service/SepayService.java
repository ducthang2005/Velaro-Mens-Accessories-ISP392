package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.SepayWebhookRequest;
import java.math.BigDecimal;

public interface SepayService {
    void processWebhook(SepayWebhookRequest request);
    void processSepayPayment(String orderCode, BigDecimal amount);
    boolean syncOrderPaymentFromSepay(String orderCode);
}
