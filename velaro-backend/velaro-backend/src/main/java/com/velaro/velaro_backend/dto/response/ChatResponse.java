// File: dto/response/ChatResponse.java
package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
public class ChatResponse {
    private String reply;
    private List<Long> productIds; // IDs sản phẩm AI đề cập
    private List<Integer> comboIds; // IDs combo AI đề cập

    // Constructor cũ để không break code khác
    public ChatResponse(String reply) {
        this.reply = reply;
        this.productIds = List.of();
        this.comboIds = List.of();
    }

    public ChatResponse(String reply, List<Long> productIds) {
        this.reply = reply;
        this.productIds = productIds;
        this.comboIds = List.of();
    }

    public ChatResponse(String reply, List<Long> productIds, List<Integer> comboIds) {
        this.reply = reply;
        this.productIds = productIds;
        this.comboIds = comboIds;
    }
}