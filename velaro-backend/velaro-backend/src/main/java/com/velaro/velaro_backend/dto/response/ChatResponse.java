// File: dto/response/ChatResponse.java
package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ChatResponse {
    private String reply;
    private List<Long> productIds; // IDs sản phẩm AI đề cập

    // Constructor cũ để không break code khác
    public ChatResponse(String reply) {
        this.reply = reply;
        this.productIds = List.of();
    }
}