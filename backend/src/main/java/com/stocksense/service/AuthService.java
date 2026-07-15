package com.stocksense.service;

import com.stocksense.dto.AuthRequest;
import com.stocksense.dto.AuthResponse;
import com.stocksense.dto.RegisterRequest;

public interface AuthService {
    AuthResponse login(AuthRequest authRequest);
    void register(RegisterRequest registerRequest);
}
