package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.response.CustomerDTO;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.PaymentRepository;
import com.velaro.velaro_backend.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final AccountRepository accountRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    @Override
    public List<CustomerDTO> getAllCustomers() {
        List<Account> customers = accountRepository.findByRoleIn(Collections.singletonList("customer"));
        List<CustomerDTO> dtos = new ArrayList<>();

        for (Account acc : customers) {
            CustomerDTO dto = new CustomerDTO();
            dto.setAccountId(acc.getAccountId());
            dto.setFullName(acc.getFullName());
            dto.setEmail(acc.getEmail());
            dto.setPhone(acc.getPhone());
            dto.setGender(acc.getGender());
            dto.setDateOfBirth(acc.getDateOfBirth());
            dto.setAvatarUrl(acc.getAvatarUrl());
            dto.setStatus(acc.getStatus());
            dto.setAddress(acc.getAddress());
            dto.setRole(acc.getRole());

            long totalOrders = orderRepository.countByAccountAccountId(acc.getAccountId());
            BigDecimal totalSpent = paymentRepository.sumAmountByAccount(acc.getAccountId());
            if (totalSpent == null) {
                totalSpent = BigDecimal.ZERO;
            }

            dto.setTotalOrders(totalOrders);
            dto.setTotalSpent(totalSpent);

            dtos.add(dto);
        }

        return dtos;
    }
}
