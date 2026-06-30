package com.project.lostfound.service.impl;

import com.project.lostfound.dto.AuthResponse;
import com.project.lostfound.dto.LoginRequest;
import com.project.lostfound.dto.RegisterRequest;
import com.project.lostfound.entity.User;
import com.project.lostfound.enums.Role;
import com.project.lostfound.repository.UserRepository;
import com.project.lostfound.security.JwtService;
import com.project.lostfound.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager; // Used to authenticate users

    @Override
    public AuthResponse login(LoginRequest request) {
        
        // Step 1: Use AuthenticationManager to verify username (email) and password.
        // If credentials are wrong, Spring Security will throw an exception automatically.
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        // Step 2: If we get here, authentication was successful. Fetch the user details.
        User user = userRepository
                .findByEmail(request.getEmail())
                .orElseThrow(
                        () -> new RuntimeException("User not found after authentication")
                );

        // Step 3: Generate a JWT token with the user's role embedded as a claim
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("role", user.getRole().name()); // e.g. "USER" or "ADMIN"
        String token = jwtService.generateToken(extraClaims, user);

        // Step 4: Return the token inside AuthResponse DTO
        return AuthResponse.builder()
                .token(token)
                .build();
    }

    @Override
    public String register(RegisterRequest request) {
        
        // Check if a user with the same email already exists
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email is already registered");
        }

        // Create a new User entity and encrypt the password before saving
        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword())) // Encrypt password
                .role(Role.USER) // Standard user role
                .isActive(true)
                .build();

        userRepository.save(user);

        return "User Registered Successfully";
    }

    @Override
    public String registerAdmin(RegisterRequest request) {
        
        // Check if an admin/user with the same email already exists
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email is already registered");
        }

        // Create a new Admin User entity and encrypt the password before saving
        User admin = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword())) // Encrypt password
                .role(Role.ADMIN) // Admin role
                .isActive(true)
                .build();

        userRepository.save(admin);

        return "Admin Registered Successfully";
    }

    @Override
    public List<User> getAllAdmins() {
        return userRepository.findByRole(Role.ADMIN);
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}
