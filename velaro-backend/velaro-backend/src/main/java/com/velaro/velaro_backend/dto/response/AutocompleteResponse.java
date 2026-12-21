package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AutocompleteResponse {
    private List<String> suggestions;
    private List<ProductPreviewDTO> products;
    private List<ProductPreviewDTO> relatedProducts;
}
