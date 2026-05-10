package com.estore.dto;

public record ProfileRequest(
    String fullName,
    String phone,
    String address,
    String city,
    String postalCode,
    String country
) {
}
