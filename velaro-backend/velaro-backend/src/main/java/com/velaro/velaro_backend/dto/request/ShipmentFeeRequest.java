package com.velaro.velaro_backend.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ShipmentFeeRequest {

    @JsonProperty("SENDER_PROVINCE")
    private Integer senderProvince;

    @JsonProperty("SENDER_DISTRICT")
    private Integer senderDistrict;

    @JsonProperty("RECEIVER_PROVINCE")
    private Integer receiverProvince;

    @JsonProperty("RECEIVER_DISTRICT")
    private Integer receiverDistrict;

    @JsonProperty("PRODUCT_TYPE")
    private String productType = "HH"; // HH = hàng hóa

    @JsonProperty("PRODUCT_WEIGHT")
    private Integer productWeight; // gram

    @JsonProperty("PRODUCT_PRICE")
    private Long productPrice;

    @JsonProperty("MONEY_COLLECTION")
    private Long moneyCollection = 0L;

    @JsonProperty("TYPE")
    private Integer type = 1;

    public Integer getSenderProvince() { return senderProvince; }
    public void setSenderProvince(Integer senderProvince) { this.senderProvince = senderProvince; }

    public Integer getSenderDistrict() { return senderDistrict; }
    public void setSenderDistrict(Integer senderDistrict) { this.senderDistrict = senderDistrict; }

    public Integer getReceiverProvince() { return receiverProvince; }
    public void setReceiverProvince(Integer receiverProvince) { this.receiverProvince = receiverProvince; }

    public Integer getReceiverDistrict() { return receiverDistrict; }
    public void setReceiverDistrict(Integer receiverDistrict) { this.receiverDistrict = receiverDistrict; }

    public String getProductType() { return productType; }
    public void setProductType(String productType) { this.productType = productType; }

    public Integer getProductWeight() { return productWeight; }
    public void setProductWeight(Integer productWeight) { this.productWeight = productWeight; }

    public Long getProductPrice() { return productPrice; }
    public void setProductPrice(Long productPrice) { this.productPrice = productPrice; }

    public Long getMoneyCollection() { return moneyCollection; }
    public void setMoneyCollection(Long moneyCollection) { this.moneyCollection = moneyCollection; }

    public Integer getType() { return type; }
    public void setType(Integer type) { this.type = type; }
}