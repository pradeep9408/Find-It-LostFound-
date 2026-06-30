package com.project.lostfound.dto;

import com.project.lostfound.entity.User;
import com.project.lostfound.enums.Role;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Safe user representation — no password, no lazy collections")
public class UserResponseDto {

    @Schema(description = "Unique ID of the user", example = "2")
    private Long id;

    @Schema(description = "First name", example = "John")
    private String firstName;

    @Schema(description = "Last name", example = "Doe")
    private String lastName;

    @Schema(description = "Email address", example = "john.doe@campus.edu")
    private String email;

    @Schema(description = "Role assigned to the user", example = "USER", allowableValues = {"USER", "ADMIN"})
    private Role role;

    @Schema(description = "Whether the account is active and can log in", example = "true")
    private Boolean active;

    public static UserResponseDto from(User user) {
        return UserResponseDto.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole())
                .active(user.getIsActive() != null ? user.getIsActive() : true)
                .build();
    }
}
