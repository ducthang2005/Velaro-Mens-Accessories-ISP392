package com.velaro.velaro_backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "ghn")
public class GhnConfig {

    private String token;
    private int shopId;
    private String baseUrl = "https://dev-online-gateway.ghn.vn";

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public int getShopId() { return shopId; }
    public void setShopId(int shopId) { this.shopId = shopId; }

    public String getBaseUrl() { return baseUrl; }
    public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
}
