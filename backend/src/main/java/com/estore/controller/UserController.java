package com.estore.controller;

import java.util.List;

import com.estore.dto.ProfileDto;
import com.estore.dto.ProfileRequest;
import com.estore.dto.UserDto;
import com.estore.dto.UserUpdateRequest;
import com.estore.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserDto> findAll() {
        return userService.findAll();
    }

    @PutMapping("/{id}")
    public UserDto update(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest request) {
        return userService.update(id, request);
    }

    @GetMapping("/{id}/profile")
    public ProfileDto getProfile(@PathVariable Long id) {
        return userService.getProfile(id);
    }

    @PutMapping("/{id}/profile")
    public ProfileDto updateProfile(@PathVariable Long id, @RequestBody ProfileRequest request) {
        return userService.updateProfile(id, request);
    }
}
