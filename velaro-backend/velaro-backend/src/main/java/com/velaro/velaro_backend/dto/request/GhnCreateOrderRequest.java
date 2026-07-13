package com.velaro.velaro_backend.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class GhnCreateOrderRequest {

    @JsonProperty("payment_type_id")
    private Integer paymentTypeId = 1; // 1 = shop trả phí

    @JsonProperty("note")
    private String note;

    @JsonProperty("required_note")
    private String requiredNote = "KHONGCHOXEMHANG";

    @JsonProperty("to_name")
    private String toName;

    @JsonProperty("to_phone")
    private String toPhone;

    @JsonProperty("to_address")
    private String toAddress;

    @JsonProperty("to_ward_code")
    private String toWardCode;

    @JsonProperty("to_district_id")
    private Integer toDistrictId;

    @JsonProperty("cod_amount")
    private Long codAmount = 0L;

    @JsonProperty("content")
    private String content;

    @JsonProperty("weight")
    private Integer weight = 500; // gram

    @JsonProperty("length")
    private Integer length = 20;

    @JsonProperty("width")
    private Integer width = 20;

    @JsonProperty("height")
    private Integer height = 10;

    @JsonProperty("insurance_value")
    private Long insuranceValue = 0L;

    @JsonProperty("service_type_id")
    private Integer serviceTypeId = 2;

    // Thông tin kho/shop gửi hàng (FROM address)
    @JsonProperty("from_name")
    private String fromName;

    @JsonProperty("from_phone")
    private String fromPhone;

    @JsonProperty("from_address")
    private String fromAddress;

    @JsonProperty("from_ward_name")
    private String fromWardName;

    @JsonProperty("from_district_name")
    private String fromDistrictName;

    @JsonProperty("from_province_name")
    private String fromProvinceName;

    @JsonProperty("items")
    private List<GhnOrderItem> items;

    @Data
    public static class GhnOrderItem {
        @JsonProperty("name")
        private String name;

        @JsonProperty("quantity")
        private Integer quantity;

        @JsonProperty("price")
        private Long price;
    }
}
