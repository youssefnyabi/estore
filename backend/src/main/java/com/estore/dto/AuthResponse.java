package com.estore.dto;

import com.estore.entity.Role;

public record AuthResponse(
    Long id,
    String fullName,
    String email,
    Role role,
    String token
) {
}
