package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.ComboItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComboItemRepository extends JpaRepository<ComboItem, Integer> {
    List<ComboItem> findByCombo_ComboId(int comboId);
    List<ComboItem> findByCombo_ComboIdIn(List<Integer> comboIds);
    void deleteByCombo_ComboId(int comboId);
}
