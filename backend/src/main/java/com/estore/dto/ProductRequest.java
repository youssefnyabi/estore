package com.estore.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ProductRequest(
    @NotBlank String name,
    String shortDescription,
    @NotBlank String description,
    String fullDescription,
    @NotNull @DecimalMin("0.0") BigDecimal price,
    BigDecimal oldPrice,
    @NotNull @Min(0) Integer stock,
    Integer minStockQuantity,
    @NotBlank String imageUrl,
    Boolean active,
    @NotNull Long categoryId,
    Long brandId,
    String model,
    String condition,
    Integer warrantyDuration,
    String warrantyType,
    Boolean promotion,
    String color,
    String capacity,
    String ram,
    String processor,
    String screenSize,
    String serialNumber,
    String imei
) {
}
