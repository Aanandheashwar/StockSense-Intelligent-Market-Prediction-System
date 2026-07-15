package com.stocksense.serviceImpl;

import com.stocksense.dto.ChangePasswordRequest;
import com.stocksense.dto.UpdateProfileRequest;
import com.stocksense.dto.UserDto;
import com.stocksense.entity.ActivityLog;
import com.stocksense.entity.User;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.mapper.DtoMapper;
import com.stocksense.repository.ActivityLogRepository;
import com.stocksense.repository.UserRepository;
import com.stocksense.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    ActivityLogRepository activityLogRepository;

    @Override
    public UserDto getProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));
        return DtoMapper.toUserDto(user);
    }

    @Override
    @Transactional
    public UserDto updateProfile(String username, UpdateProfileRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));

        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getAvatarUrl() != null) user.setAvatarUrl(request.getAvatarUrl());
        if (request.getThemePreference() != null) user.setThemePreference(request.getThemePreference());
        if (request.getEmailNotificationsEnabled() != null) user.setEmailNotificationsEnabled(request.getEmailNotificationsEnabled());
        if (request.getSecurityAlertsEnabled() != null) user.setSecurityAlertsEnabled(request.getSecurityAlertsEnabled());

        userRepository.save(user);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .user(user)
                .action("UPDATE_PROFILE")
                .description("Profile parameters updated")
                .timestamp(LocalDateTime.now())
                .build());

        return DtoMapper.toUserDto(user);
    }

    @Override
    @Transactional
    public void changePassword(String username, ChangePasswordRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));

        if (!encoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new BadRequestException("Current password matches incorrectly");
        }

        user.setPassword(encoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // Audit Log
        activityLogRepository.save(ActivityLog.builder()
                .user(user)
                .action("CHANGE_PASSWORD")
                .description("Security credentials updated")
                .timestamp(LocalDateTime.now())
                .build());
    }
}
