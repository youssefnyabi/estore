package com.estore.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.estore.entity.DiscountType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PromotionRequest(@NotBlank String code, @NotNull DiscountType discountType, @NotNull BigDecimal discountValue, LocalDate startDate, LocalDate endDate, Boolean active) {
}
