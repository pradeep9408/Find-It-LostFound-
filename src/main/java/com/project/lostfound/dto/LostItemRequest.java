package com.project.lostfound.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Request body for reporting a lost item")
public class LostItemRequest {

    @Schema(description = "Short title of the item", example = "Black Leather Wallet", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Title is required")
    private String title;

    @Schema(description = "Detailed description including identifying features", example = "Brown stitching, contains student ID and bank card", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Description is required")
    private String description;

    @Schema(description = "Category of the item", example = "Personal Items", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Category is required")
    private String category;

    @Schema(description = "Location where the item was lost", example = "University Library, 2nd Floor", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Location lost is required")
    private String locationLost;

    @Schema(description = "Date the item was lost (YYYY-MM-DD)", example = "2026-06-25", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "Date lost is required")
    private LocalDate dateLost;
}
