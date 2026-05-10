package com.estore.dto;

import java.math.BigDecimal;

public record ProductDto(
    Long id,
    String name,
    String shortDescription,
    String description,
    String fullDescription,
    BigDecimal price,
    BigDecimal oldPrice,
    Integer stock,
    Integer minStockQuantity,
    String imageUrl,
    Boolean active,
    Long categoryId,
    String categoryName,
    Long brandId,
    String brandName,
    String model,
    String condition,
    Integer warrantyDuration,
    String warrantyType,
    Boolean promotion,
    String color,
    String capacity,
    String ram,
    String processor,
    String screenSize
) {
}
