// File: dto/request/ChatMessageDto.java
package com.velaro.velaro_backend.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageDto {
    private String role;    // "user" hoac "model"
    private String content;
}