package com.estore.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.estore.entity.PaymentMethod;
import com.estore.entity.PaymentStatus;

public record PaymentDto(Long id, Long orderId, PaymentMethod method, BigDecimal amount, PaymentStatus status, LocalDateTime paymentDate, String transactionReference) {
}
