package com.velaro.velaro_backend.dto;

import java.sql.Timestamp;

public class cartItemDto {
    private int cartItemID;
    private int cartID;
    private int VariantID;
    private int quantity;
    private Timestamp added_at;

    public cartItemDto() {
    }

    public cartItemDto(int cartItemID, int cartID, int variantID, int quantity, Timestamp added_at) {
        this.cartItemID = cartItemID;
        this.cartID = cartID;
        VariantID = variantID;
        this.quantity = quantity;
        this.added_at = added_at;
    }

    public int getCartItemID() {
        return cartItemID;
    }

    public void setCartItemID(int cartItemID) {
        this.cartItemID = cartItemID;
    }

    public int getCartID() {
        return cartID;
    }

    public void setCartID(int cartID) {
        this.cartID = cartID;
    }

    public int getVariantID() {
        return VariantID;
    }

    public void setVariantID(int variantID) {
        VariantID = variantID;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public Timestamp getAdded_at() {
        return added_at;
    }

    public void setAdded_at(Timestamp added_at) {
        this.added_at = added_at;
    }
    
}
