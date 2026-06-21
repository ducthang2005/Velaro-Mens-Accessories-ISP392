package com.velaro.velaro_backend.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;

public class CreateShipmentRequest {

    @JsonProperty("ORDER_NUMBER")
    private String orderNumber;

    @JsonProperty("GROUPADDRESS_ID")
    private Integer groupAddressId = 0;

    @JsonProperty("CUS_ID")
    private Integer cusId = 0;

    @JsonProperty("DELIVERY_DATE")
    private String deliveryDate; // "dd/MM/YYYY HH:mm:ss"

    @JsonProperty("SENDER_FULLNAME")
    private String senderFullname;

    @JsonProperty("SENDER_ADDRESS")
    private String senderAddress;

    @JsonProperty("SENDER_PHONE")
    private String senderPhone;

    @JsonProperty("SENDER_EMAIL")
    private String senderEmail;

    @JsonProperty("SENDER_WARD")
    private String senderWard;

    @JsonProperty("SENDER_DISTRICT")
    private Integer senderDistrict;

    @JsonProperty("SENDER_PROVINCE")
    private Integer senderProvince;

    @JsonProperty("SENDER_LATITUDE")
    private Double senderLatitude = 0.0;

    @JsonProperty("SENDER_LONGITUDE")
    private Double senderLongitude = 0.0;

    @JsonProperty("RECEIVER_FULLNAME")
    private String receiverFullname;

    @JsonProperty("RECEIVER_ADDRESS")
    private String receiverAddress;

    @JsonProperty("RECEIVER_PHONE")
    private String receiverPhone;

    @JsonProperty("RECEIVER_EMAIL")
    private String receiverEmail;

    @JsonProperty("RECEIVER_WARD")
    private String receiverWard;

    @JsonProperty("RECEIVER_DISTRICT")
    private Integer receiverDistrict;

    @JsonProperty("RECEIVER_PROVINCE")
    private Integer receiverProvince;

    @JsonProperty("RECEIVER_LATITUDE")
    private Double receiverLatitude = 0.0;

    @JsonProperty("RECEIVER_LONGITUDE")
    private Double receiverLongitude = 0.0;

    @JsonProperty("PRODUCT_NAME")
    private String productName;

    @JsonProperty("PRODUCT_DESCRIPTION")
    private String productDescription;

    @JsonProperty("PRODUCT_QUANTITY")
    private Integer productQuantity;

    @JsonProperty("PRODUCT_PRICE")
    private Long productPrice;

    @JsonProperty("PRODUCT_WEIGHT")
    private Integer productWeight; // gram

    @JsonProperty("PRODUCT_LENGTH")
    private Integer productLength = 0;

    @JsonProperty("PRODUCT_WIDTH")
    private Integer productWidth = 0;

    @JsonProperty("PRODUCT_HEIGHT")
    private Integer productHeight = 0;

    @JsonProperty("PRODUCT_TYPE")
    private String productType = "HH";

    @JsonProperty("ORDER_PAYMENT")
    private Integer orderPayment = 1; // 1 = người gửi trả phí

    @JsonProperty("ORDER_SERVICE")
    private String orderService = "LCOD"; // dịch vụ mặc định

    @JsonProperty("ORDER_SERVICE_ADD")
    private String orderServiceAdd = "";

    @JsonProperty("ORDER_VOUCHER")
    private String orderVoucher = "";

    @JsonProperty("ORDER_NOTE")
    private String orderNote = "";

    @JsonProperty("MONEY_COLLECTION")
    private Long moneyCollection = 0L;

    @JsonProperty("MONEY_TOTALFEE")
    private Long moneyTotalfee = 0L;

    @JsonProperty("MONEY_FEECOD")
    private Long moneyFeecod = 0L;

    @JsonProperty("MONEY_FEEVAS")
    private Long moneyFeevas = 0L;

    @JsonProperty("MONEY_FEEINSURANCE")
    private Long moneyFeeinsurance = 0L;

    @JsonProperty("MONEY_FEE")
    private Long moneyFee = 0L;

    @JsonProperty("MONEY_FEEOTHER")
    private Long moneyFeeother = 0L;

    @JsonProperty("MONEY_TOTALVAT")
    private Long moneyTotalvat = 0L;

    @JsonProperty("MONEY_VAT")
    private String moneyVat = "";

    @JsonProperty("LIST_ITEM")
    private java.util.List<OrderItem> listItem;

    // Getters & Setters
    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }

    public Integer getGroupAddressId() { return groupAddressId; }
    public void setGroupAddressId(Integer groupAddressId) { this.groupAddressId = groupAddressId; }

    public Integer getCusId() { return cusId; }
    public void setCusId(Integer cusId) { this.cusId = cusId; }

    public String getDeliveryDate() { return deliveryDate; }
    public void setDeliveryDate(String deliveryDate) { this.deliveryDate = deliveryDate; }

    public String getSenderFullname() { return senderFullname; }
    public void setSenderFullname(String senderFullname) { this.senderFullname = senderFullname; }

    public String getSenderAddress() { return senderAddress; }
    public void setSenderAddress(String senderAddress) { this.senderAddress = senderAddress; }

    public String getSenderPhone() { return senderPhone; }
    public void setSenderPhone(String senderPhone) { this.senderPhone = senderPhone; }

    public String getSenderEmail() { return senderEmail; }
    public void setSenderEmail(String senderEmail) { this.senderEmail = senderEmail; }

    public String getSenderWard() { return senderWard; }
    public void setSenderWard(String senderWard) { this.senderWard = senderWard; }

    public Integer getSenderDistrict() { return senderDistrict; }
    public void setSenderDistrict(Integer senderDistrict) { this.senderDistrict = senderDistrict; }

    public Integer getSenderProvince() { return senderProvince; }
    public void setSenderProvince(Integer senderProvince) { this.senderProvince = senderProvince; }

    public Double getSenderLatitude() { return senderLatitude; }
    public void setSenderLatitude(Double senderLatitude) { this.senderLatitude = senderLatitude; }

    public Double getSenderLongitude() { return senderLongitude; }
    public void setSenderLongitude(Double senderLongitude) { this.senderLongitude = senderLongitude; }

    public String getReceiverFullname() { return receiverFullname; }
    public void setReceiverFullname(String receiverFullname) { this.receiverFullname = receiverFullname; }

    public String getReceiverAddress() { return receiverAddress; }
    public void setReceiverAddress(String receiverAddress) { this.receiverAddress = receiverAddress; }

    public String getReceiverPhone() { return receiverPhone; }
    public void setReceiverPhone(String receiverPhone) { this.receiverPhone = receiverPhone; }

    public String getReceiverEmail() { return receiverEmail; }
    public void setReceiverEmail(String receiverEmail) { this.receiverEmail = receiverEmail; }

    public String getReceiverWard() { return receiverWard; }
    public void setReceiverWard(String receiverWard) { this.receiverWard = receiverWard; }

    public Integer getReceiverDistrict() { return receiverDistrict; }
    public void setReceiverDistrict(Integer receiverDistrict) { this.receiverDistrict = receiverDistrict; }

    public Integer getReceiverProvince() { return receiverProvince; }
    public void setReceiverProvince(Integer receiverProvince) { this.receiverProvince = receiverProvince; }

    public Double getReceiverLatitude() { return receiverLatitude; }
    public void setReceiverLatitude(Double receiverLatitude) { this.receiverLatitude = receiverLatitude; }

    public Double getReceiverLongitude() { return receiverLongitude; }
    public void setReceiverLongitude(Double receiverLongitude) { this.receiverLongitude = receiverLongitude; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getProductDescription() { return productDescription; }
    public void setProductDescription(String productDescription) { this.productDescription = productDescription; }

    public Integer getProductQuantity() { return productQuantity; }
    public void setProductQuantity(Integer productQuantity) { this.productQuantity = productQuantity; }

    public Long getProductPrice() { return productPrice; }
    public void setProductPrice(Long productPrice) { this.productPrice = productPrice; }

    public Integer getProductWeight() { return productWeight; }
    public void setProductWeight(Integer productWeight) { this.productWeight = productWeight; }

    public Integer getProductLength() { return productLength; }
    public void setProductLength(Integer productLength) { this.productLength = productLength; }

    public Integer getProductWidth() { return productWidth; }
    public void setProductWidth(Integer productWidth) { this.productWidth = productWidth; }

    public Integer getProductHeight() { return productHeight; }
    public void setProductHeight(Integer productHeight) { this.productHeight = productHeight; }

    public String getProductType() { return productType; }
    public void setProductType(String productType) { this.productType = productType; }

    public Integer getOrderPayment() { return orderPayment; }
    public void setOrderPayment(Integer orderPayment) { this.orderPayment = orderPayment; }

    public String getOrderService() { return orderService; }
    public void setOrderService(String orderService) { this.orderService = orderService; }

    public String getOrderServiceAdd() { return orderServiceAdd; }
    public void setOrderServiceAdd(String orderServiceAdd) { this.orderServiceAdd = orderServiceAdd; }

    public String getOrderVoucher() { return orderVoucher; }
    public void setOrderVoucher(String orderVoucher) { this.orderVoucher = orderVoucher; }

    public String getOrderNote() { return orderNote; }
    public void setOrderNote(String orderNote) { this.orderNote = orderNote; }

    public Long getMoneyCollection() { return moneyCollection; }
    public void setMoneyCollection(Long moneyCollection) { this.moneyCollection = moneyCollection; }

    public Long getMoneyTotalfee() { return moneyTotalfee; }
    public void setMoneyTotalfee(Long moneyTotalfee) { this.moneyTotalfee = moneyTotalfee; }

    public Long getMoneyFeecod() { return moneyFeecod; }
    public void setMoneyFeecod(Long moneyFeecod) { this.moneyFeecod = moneyFeecod; }

    public Long getMoneyFeevas() { return moneyFeevas; }
    public void setMoneyFeevas(Long moneyFeevas) { this.moneyFeevas = moneyFeevas; }

    public Long getMoneyFeeinsurance() { return moneyFeeinsurance; }
    public void setMoneyFeeinsurance(Long moneyFeeinsurance) { this.moneyFeeinsurance = moneyFeeinsurance; }

    public Long getMoneyFee() { return moneyFee; }
    public void setMoneyFee(Long moneyFee) { this.moneyFee = moneyFee; }

    public Long getMoneyFeeother() { return moneyFeeother; }
    public void setMoneyFeeother(Long moneyFeeother) { this.moneyFeeother = moneyFeeother; }

    public Long getMoneyTotalvat() { return moneyTotalvat; }
    public void setMoneyTotalvat(Long moneyTotalvat) { this.moneyTotalvat = moneyTotalvat; }

    public String getMoneyVat() { return moneyVat; }
    public void setMoneyVat(String moneyVat) { this.moneyVat = moneyVat; }

    public java.util.List<OrderItem> getListItem() { return listItem; }
    public void setListItem(java.util.List<OrderItem> listItem) { this.listItem = listItem; }

    public static class OrderItem {
        @JsonProperty("PRODUCT_NAME")
        private String productName;

        @JsonProperty("PRODUCT_PRICE")
        private Long productPrice;

        @JsonProperty("PRODUCT_WEIGHT")
        private Integer productWeight;

        @JsonProperty("PRODUCT_QUANTITY")
        private Integer productQuantity;

        @JsonProperty("PRODUCT_TYPE")
        private String productType = "HH";

        public String getProductName() { return productName; }
        public void setProductName(String productName) { this.productName = productName; }

        public Long getProductPrice() { return productPrice; }
        public void setProductPrice(Long productPrice) { this.productPrice = productPrice; }

        public Integer getProductWeight() { return productWeight; }
        public void setProductWeight(Integer productWeight) { this.productWeight = productWeight; }

        public Integer getProductQuantity() { return productQuantity; }
        public void setProductQuantity(Integer productQuantity) { this.productQuantity = productQuantity; }

        public String getProductType() { return productType; }
        public void setProductType(String productType) { this.productType = productType; }
    }
}