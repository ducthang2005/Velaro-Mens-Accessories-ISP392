package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.response.CustomerDTO;

import java.util.List;

public interface CustomerService {
    List<CustomerDTO> getAllCustomers();
}
