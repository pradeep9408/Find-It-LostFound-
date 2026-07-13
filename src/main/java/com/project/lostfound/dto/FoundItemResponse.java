package com.project.lostfound.dto;

import com.project.lostfound.enums.FoundItemStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Details of a reported found item")
public class FoundItemResponse {

    @Schema(description = "Unique ID of the found item", example = "1")
    private Long id;

    @Schema(description = "Title of the item", example = "iPhone 15 Pro")
    private String title;

    @Schema(description = "Detailed description", example = "Grey colour, cracked screen protector, cat sticker on the back")
    private String description;

    @Schema(description = "Category", example = "Electronics")
    private String category;

    @Schema(description = "Location where the item was found", example = "Chemistry Block Bench")
    private String locationFound;

    @Schema(description = "Date the item was found", example = "2026-06-26")
    private LocalDate dateFound;

    @Schema(description = "Current status of the found item", example = "AVAILABLE",
            allowableValues = {"AVAILABLE", "CLAIMED", "RETURNED"})
    private FoundItemStatus status;

    @Schema(description = "Timestamp when the report was created", example = "2026-06-29T16:26:44")
    private LocalDateTime createdAt;

    @Schema(description = "Timestamp when the report was last updated", example = "2026-06-29T16:26:44")
    private LocalDateTime updatedAt;

    @Schema(description = "ID of the user who reported the item", example = "2")
    private Long userId;

    @Schema(description = "Email of the user who reported the item", example = "john.doe@campus.edu")
    private String userEmail;

    @Schema(description = "Images attached to this found item (up to 3)")
    private List<ImageResponse> images;
}
