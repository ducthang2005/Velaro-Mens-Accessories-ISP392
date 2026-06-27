package com.velaro.velaro_backend.dto.request;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class SepayWebhookRequest {
    private int id;
    private String gateway;
    private String transactionDate;
    private String accountNumber;
    private String subAccount;
    
    @com.fasterxml.jackson.annotation.JsonAlias({"amountIn", "transferAmount"})
    private BigDecimal amountIn;
    
    private BigDecimal amountOut;
    private BigDecimal accumulated;
    private String code;
    
    @com.fasterxml.jackson.annotation.JsonAlias({"transactionContent", "content", "description"})
    private String transactionContent;
    
    @com.fasterxml.jackson.annotation.JsonAlias({"referenceCode", "referenceNumber"})
    private String referenceCode;
    
    private String body;
}
