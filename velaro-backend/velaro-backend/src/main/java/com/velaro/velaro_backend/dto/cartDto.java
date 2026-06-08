package com.velaro.velaro_backend.dto;

import java.sql.Timestamp;
public class cartDto {
    private int cartID;
    private int accountID;
    private Timestamp productID;
    private Timestamp quantity;

    public cartDto() {
    }

    public cartDto(int cartID, int accountID, Timestamp productID, Timestamp quantity) {
        this.cartID = cartID;
        this.accountID = accountID;
        this.productID = productID;
        this.quantity = quantity;
    }

    public int getCartID() {
        return cartID;
    }

    public void setCartID(int cartID) {
        this.cartID = cartID;
    }

    public int getAccountID() {
        return accountID;
    }

    public void setAccountID(int accountID) {
        this.accountID = accountID;
    }

    public Timestamp getProductID() {
        return productID;
    }

    public void setProductID(Timestamp productID) {
        this.productID = productID;
    }

    public Timestamp getQuantity() {
        return quantity;
    }

    public void setQuantity(Timestamp quantity) {
        this.quantity = quantity;
    }
}
