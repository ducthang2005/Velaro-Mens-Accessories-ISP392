package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.CategoryRequest;
import com.velaro.velaro_backend.dto.response.CategoryResponse;
import com.velaro.velaro_backend.entity.Category;
import com.velaro.velaro_backend.repository.CategoryRepository;
import com.velaro.velaro_backend.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final ModelMapper modelMapper;

    @Override
    @Cacheable(value = "categories", unless = "#result == null || #result.isEmpty()")
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(category -> modelMapper.map(category, CategoryResponse.class))
                .collect(Collectors.toList());
    }

    @Override
    @Cacheable(value = "categoryDetail", key = "#id")
    public CategoryResponse getCategoryById(int id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found: " + id));
        return modelMapper.map(category, CategoryResponse.class);
    }

    @Override
    @CacheEvict(value = {"categories", "categoryDetail"}, allEntries = true)
    public CategoryResponse createCategory(CategoryRequest request) {
        Category category = modelMapper.map(request, Category.class);
        Category savedCategory = categoryRepository.save(category);
        return modelMapper.map(savedCategory, CategoryResponse.class);
    }

    @Override
    @CacheEvict(value = {"categories", "categoryDetail"}, allEntries = true)
    public CategoryResponse updateCategory(int id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found: " + id));
        
        // Cập nhật thông tin
        category.setCategoryName(request.getCategoryName());
        category.setDescription(request.getDescription());
        
        Category updatedCategory = categoryRepository.save(category);
        return modelMapper.map(updatedCategory, CategoryResponse.class);
    }

    @Override
    @CacheEvict(value = {"categories", "categoryDetail"}, allEntries = true)
    public void deleteCategory(int id) {
        if (!categoryRepository.existsById(id)) {
            throw new RuntimeException("Category not found: " + id);
        }
        categoryRepository.deleteById(id);
    }
}
