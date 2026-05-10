package com.estore.dto;

import com.estore.entity.Role;

public record UserDto(
    Long id,
    String fullName,
    String email,
    Role role,
    Boolean active
) {
}
