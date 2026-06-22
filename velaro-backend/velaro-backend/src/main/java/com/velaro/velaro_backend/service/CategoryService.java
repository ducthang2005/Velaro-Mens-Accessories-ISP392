package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.CategoryRequest;
import com.velaro.velaro_backend.dto.response.CategoryResponse;

import java.util.List;

public interface CategoryService {
    List<CategoryResponse> getAllCategories();
    CategoryResponse getCategoryById(int id);
    CategoryResponse createCategory(CategoryRequest request);
    CategoryResponse updateCategory(int id, CategoryRequest request);
    void deleteCategory(int id);
}
