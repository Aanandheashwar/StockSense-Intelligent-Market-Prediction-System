package com.stocksense.serviceImpl;

import com.stocksense.dto.AuthRequest;
import com.stocksense.dto.AuthResponse;
import com.stocksense.dto.RegisterRequest;
import com.stocksense.entity.ActivityLog;
import com.stocksense.entity.ERole;
import com.stocksense.entity.Role;
import com.stocksense.entity.User;
import com.stocksense.exception.BadRequestException;
import com.stocksense.repository.ActivityLogRepository;
import com.stocksense.repository.RoleRepository;
import com.stocksense.repository.UserRepository;
import com.stocksense.security.JwtUtils;
import com.stocksense.security.UserDetailsImpl;
import com.stocksense.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    ActivityLogRepository activityLogRepository;

    @Override
    @Transactional
    public AuthResponse login(AuthRequest authRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .collect(Collectors.toList());

        User user = userRepository.findById(userDetails.getId()).orElse(null);
        String theme = user != null ? user.getThemePreference() : "dark";

        // Log audit
        activityLogRepository.save(ActivityLog.builder()
                .user(user)
                .action("LOGIN")
                .description("User logged in successfully")
                .timestamp(LocalDateTime.now())
                .build());

        return AuthResponse.builder()
                .token(jwt)
                .id(userDetails.getId())
                .username(userDetails.getUsername())
                .email(userDetails.getEmail())
                .firstName(user != null ? user.getFirstName() : null)
                .lastName(user != null ? user.getLastName() : null)
                .avatarUrl(user != null ? user.getAvatarUrl() : null)
                .emailNotificationsEnabled(user != null ? user.isEmailNotificationsEnabled() : true)
                .securityAlertsEnabled(user != null ? user.isSecurityAlertsEnabled() : true)
                .roles(roles)
                .themePreference(theme)
                .build();
    }

    @Override
    @Transactional
    public void register(RegisterRequest registerRequest) {
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new BadRequestException("Username is already taken!");
        }

        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Email is already in use!");
        }

        // Create new user's account
        User user = User.builder()
                .username(registerRequest.getUsername())
                .email(registerRequest.getEmail())
                .password(encoder.encode(registerRequest.getPassword()))
                .firstName(registerRequest.getFirstName())
                .lastName(registerRequest.getLastName())
                .themePreference("dark")
                .emailNotificationsEnabled(true)
                .securityAlertsEnabled(true)
                .build();

        Set<Role> roles = new HashSet<>();
        Role userRole = roleRepository.findByName(ERole.ROLE_USER)
                .orElseThrow(() -> new RuntimeException("Error: Role USER is not found. Please run seeder."));
        roles.add(userRole);
        user.setRoles(roles);

        userRepository.save(user);

        // Log audit
        activityLogRepository.save(ActivityLog.builder()
                .user(user)
                .action("REGISTRATION")
                .description("New user registered: " + user.getUsername())
                .timestamp(LocalDateTime.now())
                .build());
    }
}
