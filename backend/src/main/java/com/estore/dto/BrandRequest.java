package com.estore.dto;

import jakarta.validation.constraints.NotBlank;

public record BrandRequest(@NotBlank String name, String logo) {
}
