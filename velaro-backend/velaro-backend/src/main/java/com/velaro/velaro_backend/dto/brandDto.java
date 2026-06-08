package com.velaro.velaro_backend.dto;

public class brandDto {
    private int brandID;
    private String brand_name;
    private String description;
    private String logo_url;
    public brandDto() {
    }
    public brandDto(int brandID, String brand_name, String description, String logo_url) {
        this.brandID = brandID;
        this.brand_name = brand_name;
        this.description = description;
        this.logo_url = logo_url; 
    }
    public int getBrandID() {
        return brandID;
    }
    public void setBrandID(int brandID) {
        this.brandID = brandID;
    }
    public String getBrand_name() {
        return brand_name;
    }
    public void setBrand_name(String brand_name) {
        this.brand_name = brand_name;
    }
    public String getDescription() {
        return description;
    }
    public void setDescription(String description) {
        this.description = description;
    }
    public String getLogo_url() {
        return logo_url;
    }
    public void setLogo_url(String logo_url) {
        this.logo_url = logo_url;
    }
}
