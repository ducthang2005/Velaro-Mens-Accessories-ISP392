package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressSuggestionResponse {
    private String primaryText;
    private String secondaryText;
    private String detailAddress;
    private String fullText;
    private String magicKey;
    private boolean inSelectedArea;
    private String detectedWard;
    private String detectedWardCode;
    private String detectedProvince;
    private String detectedProvinceId;
}
