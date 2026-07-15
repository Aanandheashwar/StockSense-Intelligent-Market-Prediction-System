package com.stocksense.service;

import com.stocksense.dto.ChangePasswordRequest;
import com.stocksense.dto.UpdateProfileRequest;
import com.stocksense.dto.UserDto;

public interface UserService {
    UserDto getProfile(String username);
    UserDto updateProfile(String username, UpdateProfileRequest request);
    void changePassword(String username, ChangePasswordRequest request);
}
