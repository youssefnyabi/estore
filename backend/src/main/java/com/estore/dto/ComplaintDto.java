package com.estore.dto;

import java.time.LocalDateTime;

import com.estore.entity.ComplaintStatus;

public record ComplaintDto(Long id, Long userId, Long orderId, String subject, String message, ComplaintStatus status, LocalDateTime createdAt) {
}
