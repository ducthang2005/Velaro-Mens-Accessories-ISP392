package com.velaro.velaro_backend.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class GhnFeeRequest {

    @JsonProperty("service_type_id")
    private Integer serviceTypeId = 2;

    @JsonProperty("from_district_id")
    private Integer fromDistrictId;

    @JsonProperty("to_district_id")
    private Integer toDistrictId;

    @JsonProperty("to_ward_code")
    private String toWardCode;

    @JsonProperty("weight")
    private Integer weight; // gram

    @JsonProperty("insurance_value")
    private Long insuranceValue = 0L;
}
