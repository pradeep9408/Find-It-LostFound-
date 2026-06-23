package com.project.lostfound.service.impl;

import com.project.lostfound.dto.RegisterRequest;
import com.project.lostfound.entity.User;
import com.project.lostfound.enums.Role;
import com.project.lostfound.repository.UserRepository;
import com.project.lostfound.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    @Override
    public String register(RegisterRequest request) {

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(
                        passwordEncoder.encode(
                                request.getPassword()
                        )
                )
                .role(Role.USER)
                .isActive(true)
                .build();

        userRepository.save(user);

        return "User Registered Successfully";
    }

    @Override
    public String registerAdmin(RegisterRequest request) {

        User admin = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(
                        passwordEncoder.encode(
                                request.getPassword()
                        )
                )
                .role(Role.ADMIN)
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