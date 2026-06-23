package com.project.lostfound.service;

import com.project.lostfound.dto.RegisterRequest;
import com.project.lostfound.entity.User;
import com.project.lostfound.dto.AuthResponse;
import com.project.lostfound.dto.LoginRequest;

import java.util.List;

public interface AuthService {

    String register(RegisterRequest request);

    String registerAdmin(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    List<User> getAllAdmins();

    List<User> getAllUsers();
}