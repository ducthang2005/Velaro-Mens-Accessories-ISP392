// File: dto/request/ChatRequest.java
package com.velaro.velaro_backend.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatRequest {
    private String message;
    private List<ChatMessageDto> history; // rong neu la cau dau tien
}