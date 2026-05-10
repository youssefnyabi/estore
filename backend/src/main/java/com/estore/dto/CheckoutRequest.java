package com.estore.dto;

import jakarta.validation.constraints.NotNull;

public record CheckoutRequest(
    @NotNull Long userId,
    String fullName,
    String phone,
    String email,
    String address,
    String city,
    String postalCode,
    String deliveryMethod,
    String paymentMethod
) {
}
