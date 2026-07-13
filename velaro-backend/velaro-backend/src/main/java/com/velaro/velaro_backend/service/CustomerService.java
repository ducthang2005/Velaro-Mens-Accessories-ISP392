package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.CustomerRequest;
import com.velaro.velaro_backend.dto.response.CustomerDTO;

import java.util.List;

public interface CustomerService {
    List<CustomerDTO> getAllCustomers();
    CustomerDTO createCustomer(CustomerRequest request);
    CustomerDTO updateCustomer(Integer id, CustomerRequest request);
    void deleteCustomer(Integer id);
}
