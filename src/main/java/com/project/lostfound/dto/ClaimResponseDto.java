package com.project.lostfound.dto;

import com.project.lostfound.enums.ClaimStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Details of a submitted claim request")
public class ClaimResponseDto {

    @Schema(description = "Unique ID of the claim", example = "1")
    private Long id;

    @Schema(description = "ID of the user who submitted the claim", example = "2")
    private Long claimantId;

    @Schema(description = "Email of the user who submitted the claim", example = "john.doe@campus.edu")
    private String claimantEmail;

    @Schema(description = "ID of the lost item being claimed (null if claiming a found item)", example = "null", nullable = true)
    private Long lostItemId;

    @Schema(description = "ID of the found item being claimed (null if claiming a lost item)", example = "1", nullable = true)
    private Long foundItemId;

    @Schema(description = "Proof of ownership description", example = "It has a blue cover case and a cat sticker on the back.")
    private String description;

    @Schema(description = "Current status of the claim", example = "PENDING",
            allowableValues = {"PENDING", "APPROVED", "REJECTED"})
    private ClaimStatus status;

    @Schema(description = "Timestamp when the claim was submitted", example = "2026-06-29T16:45:00")
    private LocalDateTime createdAt;
}
