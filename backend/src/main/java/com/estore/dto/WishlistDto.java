package com.estore.dto;

import java.time.LocalDateTime;

public record WishlistDto(Long id, Long userId, Long productId, String productName, String imageUrl, LocalDateTime createdAt) {
}
