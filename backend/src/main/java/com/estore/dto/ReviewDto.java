package com.estore.dto;

import java.time.LocalDateTime;

public record ReviewDto(Long id, Long userId, String customerName, Long productId, String productName, Integer rating, String comment, LocalDateTime createdAt) {
}
