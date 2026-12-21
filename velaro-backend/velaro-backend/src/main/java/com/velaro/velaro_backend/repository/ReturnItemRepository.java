package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.ReturnItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface ReturnItemRepository extends JpaRepository<ReturnItem, Integer> {
    List<ReturnItem> findByReturnRequest_ReturnId(int returnId);
    List<ReturnItem> findByReturnRequest_ReturnIdIn(Collection<Integer> returnIds);

    @Query("SELECT ri FROM ReturnItem ri JOIN FETCH ri.returnRequest JOIN FETCH ri.orderItem oi JOIN FETCH oi.order o JOIN FETCH o.account LEFT JOIN FETCH o.voucher LEFT JOIN FETCH oi.variant v LEFT JOIN FETCH v.product p LEFT JOIN FETCH p.category LEFT JOIN FETCH p.brand WHERE ri.returnRequest.returnId IN :returnIds")
    List<ReturnItem> findByReturnRequestIdsWithDetails(@Param("returnIds") Collection<Integer> returnIds);
}