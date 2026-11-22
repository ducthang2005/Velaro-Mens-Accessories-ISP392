package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressVerifyResponse {
    private String status; // MATCH, MISMATCH, NOT_FOUND, SERVICE_UNAVAILABLE
    private boolean valid;
    private String source; // LOCAL_RULE, ARCGIS_MAGIC_KEY, NOMINATIM, PHOTON, NONE
    private String selectedProvince;
    private String selectedWard;
    private String detectedProvince;
    private String detectedProvinceId;
    private String detectedWard;
    private String detectedWardCode;
    private String matchedDisplayName;
    private String lat;
    private String lon;
    private String message;
}
