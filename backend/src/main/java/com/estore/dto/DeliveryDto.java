package com.estore.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.estore.entity.DeliveryStatus;

public record DeliveryDto(Long id, Long orderId, String fullName, String phone, String address, String city, String postalCode, BigDecimal deliveryFee, DeliveryStatus status, LocalDate estimatedDate) {
}
