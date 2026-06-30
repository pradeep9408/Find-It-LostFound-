package com.project.lostfound.service;

import com.project.lostfound.dto.UserResponseDto;

import java.util.List;

public interface AdminService {

    List<UserResponseDto> getAllUsers();

    void disableUser(Long id);

    void enableUser(Long id);

    void deleteUser(Long id);
}
