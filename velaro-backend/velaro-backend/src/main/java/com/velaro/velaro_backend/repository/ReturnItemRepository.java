package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.ReturnItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ReturnItemRepository extends JpaRepository<ReturnItem, Integer> {
    List<ReturnItem> findByReturnRequest_ReturnId(int returnId);
    List<ReturnItem> findByReturnRequest_ReturnIdIn(Collection<Integer> returnIds);
}