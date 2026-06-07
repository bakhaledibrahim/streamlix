package com.movieapp.service;

import com.movieapp.dto.user.ChangePasswordRequest;
import com.movieapp.dto.user.UpdateProfileRequest;
import com.movieapp.dto.user.UserPreferenceRequest;
import com.movieapp.dto.user.UserPreferenceResponse;
import com.movieapp.dto.user.UserProfileResponse;
import com.movieapp.entity.User;
import com.movieapp.entity.UserPreference;
import com.movieapp.exception.BadRequestException;
import com.movieapp.exception.ResourceNotFoundException;
import com.movieapp.repository.UserPreferenceRepository;
import com.movieapp.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserPreferenceRepository userPreferenceRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       UserPreferenceRepository userPreferenceRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.userPreferenceRepository = userPreferenceRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getUserProfile(Long userId) {
        User user = findUserById(userId);
        return toProfileResponse(user);
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUserById(userId);

        if (request.getUsername() != null && !request.getUsername().equals(user.getUsername())) {
            if (userRepository.existsByUsername(request.getUsername())) {
                throw new com.movieapp.exception.DuplicateResourceException("Username already taken");
            }
            user.setUsername(request.getUsername());
        }
        if (request.getAvatar() != null) user.setAvatar(request.getAvatar());
        if (request.getCountry() != null) user.setCountry(request.getCountry());
        if (request.getLanguage() != null) user.setLanguage(request.getLanguage());
        if (request.getTheme() != null) user.setTheme(request.getTheme());
        if (request.getBio() != null) user.setBio(request.getBio());

        user = userRepository.save(user);
        return toProfileResponse(user);
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = findUserById(userId);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Transactional
    public void deleteAccount(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User", "id", String.valueOf(userId));
        }
        userRepository.deleteById(userId);
    }

    @Transactional(readOnly = true)
    public UserPreferenceResponse getPreferences(Long userId) {
        return userPreferenceRepository.findByUserId(userId)
                .map(pref -> new UserPreferenceResponse(pref.getId(), pref.getPreferences()))
                .orElse(new UserPreferenceResponse(null, "{}"));
    }

    @Transactional
    public UserPreferenceResponse updatePreferences(Long userId, UserPreferenceRequest request) {
        User user = findUserById(userId);
        UserPreference pref = userPreferenceRepository.findByUserId(userId)
                .orElseGet(() -> {
                    UserPreference p = new UserPreference();
                    p.setUser(user);
                    return p;
                });
        pref.setPreferences(request.getPreferences());
        pref = userPreferenceRepository.save(pref);
        return new UserPreferenceResponse(pref.getId(), pref.getPreferences());
    }

    private User findUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(id)));
    }

    private UserProfileResponse toProfileResponse(User user) {
        UserProfileResponse response = new UserProfileResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setAvatar(user.getAvatar());
        response.setCountry(user.getCountry());
        response.setLanguage(user.getLanguage());
        response.setTheme(user.getTheme());
        response.setEmailVerified(user.isEmailVerified());
        response.setCreatedAt(user.getCreatedAt());
        response.setBio(user.getBio());
        return response;
    }
}
