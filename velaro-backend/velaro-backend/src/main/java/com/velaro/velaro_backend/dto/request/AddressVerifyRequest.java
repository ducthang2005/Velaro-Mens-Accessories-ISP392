package com.velaro.velaro_backend.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressVerifyRequest {
    private String provinceId;
    private String provinceName;
    private String wardCode;
    private String wardName;
    private String detailAddress;
    private String magicKey;
    private String suggestedFullText;
}
