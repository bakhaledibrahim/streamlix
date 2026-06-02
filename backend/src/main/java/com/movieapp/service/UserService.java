package com.movieapp.service;

import com.movieapp.dto.user.UpdateProfileRequest;
import com.movieapp.dto.user.UserProfileResponse;
import com.movieapp.entity.User;
import com.movieapp.exception.ResourceNotFoundException;
import com.movieapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getUserProfile(Long userId) {
        User user = findUserById(userId);
        return toProfileResponse(user);
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUserById(userId);

        if (request.getAvatar() != null) user.setAvatar(request.getAvatar());
        if (request.getCountry() != null) user.setCountry(request.getCountry());
        if (request.getLanguage() != null) user.setLanguage(request.getLanguage());
        if (request.getTheme() != null) user.setTheme(request.getTheme());

        user = userRepository.save(user);
        return toProfileResponse(user);
    }

    @Transactional
    public void deleteAccount(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User", "id", String.valueOf(userId));
        }
        userRepository.deleteById(userId);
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
        return response;
    }
}