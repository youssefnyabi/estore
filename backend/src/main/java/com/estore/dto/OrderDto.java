package com.estore.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.estore.entity.DeliveryStatus;
import com.estore.entity.OrderStatus;
import com.estore.entity.PaymentStatus;

public record OrderDto(
    Long id,
    String orderNumber,
    Long userId,
    String customerName,
    OrderStatus status,
    PaymentStatus paymentStatus,
    DeliveryStatus deliveryStatus,
    BigDecimal total,
    LocalDateTime createdAt,
    List<OrderItemDto> items
) {
}
