package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class ShipmentResponse {
    private int shipmentId;
    private int orderId;
    private String tracking_code;
    private String shipment_status;
    private Timestamp shipped_at;
    private Timestamp delivered_at;
}
