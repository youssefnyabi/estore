package com.estore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ReturnRequestDto(@NotNull Long userId, @NotNull Long orderId, @NotNull Long productId, @NotBlank String reason) {
}
