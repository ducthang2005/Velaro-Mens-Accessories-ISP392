package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.entity.Combo;
import java.util.List;

public interface ComboService {
    List<Combo> getAllCombos();
    List<Combo> getActiveCombos();
    Combo getComboById(int id);
    Combo createCombo(Combo combo);
    Combo updateCombo(int id, Combo combo);
    void deleteCombo(int id);
    
    List<com.velaro.velaro_backend.entity.ComboImage> getGalleryImages(int comboId);
    com.velaro.velaro_backend.entity.ComboImage uploadGalleryImage(int comboId, org.springframework.web.multipart.MultipartFile file);
    void deleteGalleryImage(int imageId);
    String uploadComboThumbnail(org.springframework.web.multipart.MultipartFile file) throws java.io.IOException;

    List<com.velaro.velaro_backend.entity.ComboItem> getComboItems(int comboId);
    void updateComboItems(int comboId, List<com.velaro.velaro_backend.dto.ComboItemRequest> items);
}
