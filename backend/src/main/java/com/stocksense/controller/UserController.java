package com.stocksense.controller;

import com.stocksense.dto.ChangePasswordRequest;
import com.stocksense.dto.MessageResponse;
import com.stocksense.dto.UpdateProfileRequest;
import com.stocksense.dto.UserDto;
import com.stocksense.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    @Autowired
    UserService userService;

    private String getCurrentUsername() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    @GetMapping("/profile")
    public ResponseEntity<UserDto> getProfile() {
        UserDto userDto = userService.getProfile(getCurrentUsername());
        return ResponseEntity.ok(userDto);
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDto> updateProfile(@RequestBody UpdateProfileRequest request) {
        UserDto userDto = userService.updateProfile(getCurrentUsername(), request);
        return ResponseEntity.ok(userDto);
    }

    @PutMapping("/change-password")
    public ResponseEntity<MessageResponse> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(getCurrentUsername(), request);
        return ResponseEntity.ok(new MessageResponse("Password updated successfully!"));
    }
}
