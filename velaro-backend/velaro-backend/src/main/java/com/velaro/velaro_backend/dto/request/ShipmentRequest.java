package com.velaro.velaro_backend.dto.request;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class ShipmentRequest {
    private Integer orderId;
    private String tracking_code;
    private String shipment_status;
    private Timestamp shipped_at;
    private Timestamp delivered_at;
}