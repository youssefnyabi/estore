package com.estore.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ComplaintRequest(@NotNull Long userId, Long orderId, @NotBlank String subject, @NotBlank String message) {
}
