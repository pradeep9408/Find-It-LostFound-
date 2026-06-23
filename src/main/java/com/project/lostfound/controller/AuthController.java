package com.project.lostfound.controller;

import com.project.lostfound.dto.AuthResponse;
import com.project.lostfound.dto.LoginRequest;
import com.project.lostfound.dto.RegisterRequest;
import com.project.lostfound.entity.User;
import com.project.lostfound.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<String> register(
            @Valid
            @RequestBody RegisterRequest request
    ) {

        return ResponseEntity.ok(
                authService.register(request)
        );
    }

    @PostMapping("/admin/register")
    public ResponseEntity<String> registerAdmin(
            @Valid
            @RequestBody RegisterRequest request
    ) {

        return ResponseEntity.ok(
                authService.registerAdmin(request)
        );
    }

    @GetMapping("/admins")
    public ResponseEntity<List<User>> getAllAdmins() {

        return ResponseEntity.ok(
                authService.getAllAdmins()
        );
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {

        return ResponseEntity.ok(
                authService.getAllUsers()
        );
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid
            @RequestBody LoginRequest request
    ) {

        return ResponseEntity.ok(
                authService.login(request)
        );
    }
}