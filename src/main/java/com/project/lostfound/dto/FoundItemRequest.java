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
@Schema(description = "Request body for reporting a found item")
public class FoundItemRequest {

    @Schema(description = "Short title of the item", example = "iPhone 15 Pro", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Title is required")
    private String title;

    @Schema(description = "Detailed description including identifying features", example = "Grey colour, cracked screen protector, cat sticker on the back", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Description is required")
    private String description;

    @Schema(description = "Category of the item", example = "Electronics", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Category is required")
    private String category;

    @Schema(description = "Location where the item was found", example = "Chemistry Block Bench", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Location found is required")
    private String locationFound;

    @Schema(description = "Date the item was found (YYYY-MM-DD)", example = "2026-06-26", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "Date found is required")
    private LocalDate dateFound;
}
