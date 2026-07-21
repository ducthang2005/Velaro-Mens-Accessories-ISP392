package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.ComboImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComboImageRepository extends JpaRepository<ComboImage, Integer> {
    List<ComboImage> findByComboComboId(int comboId);
}
