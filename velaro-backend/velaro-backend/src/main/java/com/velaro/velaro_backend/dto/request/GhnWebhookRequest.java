package com.velaro.velaro_backend.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class GhnWebhookRequest {

    @JsonProperty("OrderCode")
    private String orderCode;

    @JsonProperty("Status")
    private String status;

    // Fallback for snake_case if GHN payload changes format
    @JsonProperty("order_code")
    public void setOrderCodeFallback(String orderCode) {
        if (this.orderCode == null) this.orderCode = orderCode;
    }

    @JsonProperty("status")
    public void setStatusFallback(String status) {
        if (this.status == null) this.status = status;
    }
}
