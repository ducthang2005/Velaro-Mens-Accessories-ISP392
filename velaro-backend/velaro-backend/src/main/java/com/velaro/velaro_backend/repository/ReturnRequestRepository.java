package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.ReturnRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Integer> {
    List<ReturnRequest> findByAccountAccountIdOrderByCreatedAtDesc(Integer accountId);
    List<ReturnRequest> findByReturnStatusOrderByCreatedAtDesc(String status);
    List<ReturnRequest> findAllByOrderByCreatedAtDesc();
    boolean existsByOrderOrderIdAndReturnStatusIn(Integer orderId, List<String> statuses);
    List<ReturnRequest> findByOrderOrderIdOrderByCreatedAtAsc(Integer orderId);
}