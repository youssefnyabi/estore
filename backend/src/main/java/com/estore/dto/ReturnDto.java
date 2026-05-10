package com.estore.dto;

import java.time.LocalDateTime;

import com.estore.entity.ReturnStatus;

public record ReturnDto(Long id, Long userId, Long orderId, Long productId, String productName, String reason, ReturnStatus status, LocalDateTime createdAt) {
}
