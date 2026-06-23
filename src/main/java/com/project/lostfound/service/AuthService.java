package com.project.lostfound.service;

import com.project.lostfound.dto.RegisterRequest;
import com.project.lostfound.entity.User;

import java.util.List;

public interface AuthService {

    String register(RegisterRequest request);

    String registerAdmin(RegisterRequest request);

    List<User> getAllAdmins();

    List<User> getAllUsers();
}