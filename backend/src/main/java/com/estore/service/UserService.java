package com.estore.service;

import java.util.List;

import com.estore.dto.ProfileDto;
import com.estore.dto.ProfileRequest;
import com.estore.dto.UserDto;
import com.estore.dto.UserUpdateRequest;
import com.estore.entity.Profile;
import com.estore.entity.User;
import com.estore.exception.ApiException;
import com.estore.repository.ProfileRepository;
import com.estore.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    public UserService(UserRepository userRepository, ProfileRepository profileRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    public List<UserDto> findAll() {
        return userRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional
    public UserDto update(Long id, UserUpdateRequest request) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        user.setFullName(request.fullName());
        user.setRole(request.role());
        user.setActive(request.active());
        return toDto(userRepository.save(user));
    }

    @Transactional
    public ProfileDto getProfile(Long userId) {
        User user = getUser(userId);
        Profile profile = getOrCreateProfile(user);
        return toProfileDto(profile);
    }

    @Transactional
    public ProfileDto updateProfile(Long userId, ProfileRequest request) {
        User user = getUser(userId);
        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName());
            userRepository.save(user);
        }

        Profile profile = getOrCreateProfile(user);
        profile.setPhone(request.phone());
        profile.setAddress(request.address());
        profile.setCity(request.city());
        profile.setPostalCode(request.postalCode());
        profile.setCountry(request.country());
        return toProfileDto(profileRepository.save(profile));
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }

    private Profile getOrCreateProfile(User user) {
        return profileRepository.findByUserId(user.getId()).orElseGet(() -> {
            Profile profile = new Profile();
            profile.setUser(user);
            return profileRepository.save(profile);
        });
    }

    private UserDto toDto(User user) {
        return new UserDto(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole(),
            !Boolean.FALSE.equals(user.getActive())
        );
    }

    private ProfileDto toProfileDto(Profile profile) {
        User user = profile.getUser();
        return new ProfileDto(
            profile.getId(),
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            profile.getPhone(),
            profile.getAddress(),
            profile.getCity(),
            profile.getPostalCode(),
            profile.getCountry()
        );
    }
}
