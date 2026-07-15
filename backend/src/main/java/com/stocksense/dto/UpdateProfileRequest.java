package com.stocksense.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String firstName;
    private String lastName;
    private String avatarUrl;
    private String themePreference;
    private Boolean emailNotificationsEnabled;
    private Boolean securityAlertsEnabled;
}
