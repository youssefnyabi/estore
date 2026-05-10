package com.estore.dto;

public record CategoryDto(
    Long id,
    String name,
    String slug,
    String description,
    String image
) {
}
