package com.estore.dto;

public record ProfileDto(
    Long id,
    Long userId,
    String fullName,
    String email,
    String phone,
    String address,
    String city,
    String postalCode,
    String country
) {
}
