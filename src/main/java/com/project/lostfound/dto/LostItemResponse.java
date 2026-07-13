package com.project.lostfound.dto;

import com.project.lostfound.enums.LostItemStatus;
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
@Schema(description = "Details of a reported lost item")
public class LostItemResponse {

    @Schema(description = "Unique ID of the lost item", example = "1")
    private Long id;

    @Schema(description = "Title of the item", example = "Black Leather Wallet")
    private String title;

    @Schema(description = "Detailed description", example = "Brown stitching, contains student ID and bank card")
    private String description;

    @Schema(description = "Category", example = "Personal Items")
    private String category;

    @Schema(description = "Location where the item was lost", example = "University Library, 2nd Floor")
    private String locationLost;

    @Schema(description = "Date the item was lost", example = "2026-06-25")
    private LocalDate dateLost;

    @Schema(description = "Current status of the lost item", example = "OPEN")
    private LostItemStatus status;

    @Schema(description = "Timestamp when the report was created", example = "2026-06-29T16:26:44")
    private LocalDateTime createdAt;

    @Schema(description = "Timestamp when the report was last updated", example = "2026-06-29T16:26:44")
    private LocalDateTime updatedAt;

    @Schema(description = "ID of the user who reported the item", example = "2")
    private Long userId;

    @Schema(description = "Email of the user who reported the item", example = "john.doe@campus.edu")
    private String userEmail;

    @Schema(description = "Images attached to this lost item (up to 3)")
    private List<ImageResponse> images;
}
