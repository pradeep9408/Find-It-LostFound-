package com.project.lostfound.controller;

import com.project.lostfound.dto.UserResponseDto;
import com.project.lostfound.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Management", description = "Admin-only endpoints for user account management")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final AdminService adminService;

    @Operation(
            summary = "Get all users",
            description = "Returns a list of all registered users on the platform. **ADMIN only.**"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "List of users returned",
                    content = @Content(schema = @Schema(implementation = UserResponseDto.class))),
            @ApiResponse(responseCode = "403", description = "Access denied — ADMIN role required",
                    content = @Content)
    })
    @GetMapping("/users")
    public ResponseEntity<List<UserResponseDto>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @Operation(
            summary = "Disable a user account",
            description = "Sets the user's account to inactive. The user will not be able to log in. **ADMIN only.**"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User disabled",
                    content = @Content(schema = @Schema(example = "User account has been disabled successfully"))),
            @ApiResponse(responseCode = "403", description = "Access denied — ADMIN role required",
                    content = @Content),
            @ApiResponse(responseCode = "404", description = "User not found", content = @Content)
    })
    @PutMapping("/users/{id}/disable")
    public ResponseEntity<String> disableUser(
            @Parameter(description = "ID of the user to disable", required = true, example = "2")
            @PathVariable Long id
    ) {
        adminService.disableUser(id);
        return ResponseEntity.ok("User account has been disabled successfully");
    }

    @Operation(
            summary = "Enable a user account",
            description = "Restores an inactive user account, allowing them to log in again. **ADMIN only.**"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User enabled",
                    content = @Content(schema = @Schema(example = "User account has been enabled successfully"))),
            @ApiResponse(responseCode = "403", description = "Access denied — ADMIN role required",
                    content = @Content),
            @ApiResponse(responseCode = "404", description = "User not found", content = @Content)
    })
    @PutMapping("/users/{id}/enable")
    public ResponseEntity<String> enableUser(
            @Parameter(description = "ID of the user to enable", required = true, example = "2")
            @PathVariable Long id
    ) {
        adminService.enableUser(id);
        return ResponseEntity.ok("User account has been enabled successfully");
    }

    @Operation(
            summary = "Delete a user account",
            description = "Permanently deletes a user account and all associated data. **ADMIN only. This action cannot be undone.**"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User deleted",
                    content = @Content(schema = @Schema(example = "User account has been deleted successfully"))),
            @ApiResponse(responseCode = "403", description = "Access denied — ADMIN role required",
                    content = @Content),
            @ApiResponse(responseCode = "404", description = "User not found", content = @Content)
    })
    @DeleteMapping("/users/{id}")
    public ResponseEntity<String> deleteUser(
            @Parameter(description = "ID of the user to delete", required = true, example = "2")
            @PathVariable Long id
    ) {
        adminService.deleteUser(id);
        return ResponseEntity.ok("User account has been deleted successfully");
    }
}
