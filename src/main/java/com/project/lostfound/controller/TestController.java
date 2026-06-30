package com.project.lostfound.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
@Tag(name = "Role Verification", description = "Utility endpoints for verifying role-based access")
@SecurityRequirement(name = "bearerAuth")
public class TestController {

    @Operation(
            summary = "Verify USER access",
            description = "Returns a success message if the caller has USER or ADMIN role."
    )
    @ApiResponse(responseCode = "200", description = "Access granted",
            content = @Content(schema = @Schema(example = "Success: You accessed the USER protected endpoint!")))
    @ApiResponse(responseCode = "403", description = "Access denied", content = @Content)
    @GetMapping("/user")
    public ResponseEntity<String> userEndpoint() {
        return ResponseEntity.ok("Success: You accessed the USER protected endpoint!");
    }

    @Operation(
            summary = "Verify ADMIN access",
            description = "Returns a success message if the caller has the ADMIN role."
    )
    @ApiResponse(responseCode = "200", description = "Access granted",
            content = @Content(schema = @Schema(example = "Success: You accessed the ADMIN protected endpoint!")))
    @ApiResponse(responseCode = "403", description = "Access denied — ADMIN role required", content = @Content)
    @GetMapping("/admin")
    public ResponseEntity<String> adminEndpoint() {
        return ResponseEntity.ok("Success: You accessed the ADMIN protected endpoint!");
    }
}
