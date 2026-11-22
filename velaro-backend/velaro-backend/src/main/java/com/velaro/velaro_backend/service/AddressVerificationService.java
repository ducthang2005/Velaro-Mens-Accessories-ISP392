package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.AddressVerifyRequest;
import com.velaro.velaro_backend.dto.response.AddressSuggestionResponse;
import com.velaro.velaro_backend.dto.response.AddressVerifyResponse;

import java.util.List;

public interface AddressVerificationService {

    List<AddressSuggestionResponse> suggestAddresses(
            String query,
            String provinceId,
            String provinceName,
            String wardCode,
            String wardName
    );

    AddressVerifyResponse verifyAddress(AddressVerifyRequest request);
}
