package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.ReturnRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Integer> {
    List<ReturnRequest> findByAccountAccountIdOrderByCreatedAtDesc(Integer accountId);
    List<ReturnRequest> findByReturnStatusOrderByCreatedAtDesc(String status);
    List<ReturnRequest> findAllByOrderByCreatedAtDesc();

    @Query("SELECT r FROM ReturnRequest r JOIN FETCH r.order o JOIN FETCH o.account LEFT JOIN FETCH o.voucher JOIN FETCH r.account LEFT JOIN FETCH r.reviewedByAccount ORDER BY r.createdAt DESC")
    List<ReturnRequest> findAllWithDetailsOrderByCreatedAtDesc();

    @Query("SELECT r FROM ReturnRequest r JOIN FETCH r.order o JOIN FETCH o.account LEFT JOIN FETCH o.voucher JOIN FETCH r.account LEFT JOIN FETCH r.reviewedByAccount WHERE r.returnStatus = :status ORDER BY r.createdAt DESC")
    List<ReturnRequest> findByReturnStatusWithDetailsOrderByCreatedAtDesc(@Param("status") String status);

    @Query("SELECT r FROM ReturnRequest r JOIN FETCH r.order o JOIN FETCH o.account LEFT JOIN FETCH o.voucher JOIN FETCH r.account LEFT JOIN FETCH r.reviewedByAccount WHERE r.account.accountId = :accountId ORDER BY r.createdAt DESC")
    List<ReturnRequest> findByAccountIdWithDetailsOrderByCreatedAtDesc(@Param("accountId") Integer accountId);

    boolean existsByOrderOrderIdAndReturnStatusIn(Integer orderId, List<String> statuses);
    List<ReturnRequest> findByOrderOrderIdOrderByCreatedAtAsc(Integer orderId);
}