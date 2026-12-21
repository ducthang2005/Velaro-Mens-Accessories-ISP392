package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.CustomerRequest;
import com.velaro.velaro_backend.dto.response.CustomerDTO;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.OrderRepository;
import com.velaro.velaro_backend.repository.PaymentRepository;
import com.velaro.velaro_backend.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final AccountRepository accountRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<CustomerDTO> getAllCustomers() {
        List<Account> customers = accountRepository.findByRoleIn(Collections.singletonList("customer"));
        if (customers.isEmpty()) {
            return List.of();
        }

        Map<Integer, Long> orderCountMap = new HashMap<>();
        for (Object[] row : orderRepository.countOrdersGroupedByAccount()) {
            if (row[0] != null && row[1] != null) {
                orderCountMap.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
            }
        }

        Map<Integer, BigDecimal> totalSpentMap = new HashMap<>();
        for (Object[] row : paymentRepository.sumCompletedAmountGroupedByAccount()) {
            if (row[0] != null && row[1] != null) {
                totalSpentMap.put(((Number) row[0]).intValue(), (BigDecimal) row[1]);
            }
        }

        List<CustomerDTO> dtos = new ArrayList<>();

        for (Account acc : customers) {
            if ("deleted".equals(acc.getStatus())) {
                continue;
            }
            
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

            long totalOrders = orderCountMap.getOrDefault(acc.getAccountId(), 0L);
            BigDecimal totalSpent = totalSpentMap.getOrDefault(acc.getAccountId(), BigDecimal.ZERO);

            dto.setTotalOrders(totalOrders);
            dto.setTotalSpent(totalSpent);

            dtos.add(dto);
        }

        return dtos;
    }

    @Override
    public CustomerDTO createCustomer(CustomerRequest request) {
        if (accountRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }
        
        Account account = new Account();
        account.setFullName(request.getFullName());
        account.setEmail(request.getEmail());
        account.setPhone(request.getPhone());
        account.setPasswordHash(passwordEncoder.encode("Velaro@123")); // Default password
        account.setRole("customer");
        account.setStatus(request.getStatus() != null ? request.getStatus() : "active");
        
        Account savedAccount = accountRepository.save(account);
        return mapToDTO(savedAccount);
    }

    @Override
    public CustomerDTO updateCustomer(Integer id, CustomerRequest request) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
                
        account.setFullName(request.getFullName());
        account.setEmail(request.getEmail());
        account.setPhone(request.getPhone());
        if (request.getStatus() != null) {
            account.setStatus(request.getStatus());
        }
        
        Account savedAccount = accountRepository.save(account);
        return mapToDTO(savedAccount);
    }

    @Override
    public void deleteCustomer(Integer id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
        account.setStatus("deleted"); // Soft delete
        accountRepository.save(account);
    }

    private CustomerDTO mapToDTO(Account acc) {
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

        return dto;
    }
}
