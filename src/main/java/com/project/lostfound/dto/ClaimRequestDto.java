package com.project.lostfound.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Request body for submitting a claim. Provide either lostItemId or foundItemId — not both.")
public class ClaimRequestDto {

    @Schema(description = "ID of the lost item being claimed (null if claiming a found item)", example = "null", nullable = true)
    private Long lostItemId;

    @Schema(description = "ID of the found item being claimed (null if claiming a lost item)", example = "1", nullable = true)
    private Long foundItemId;

    @Schema(
            description = "Proof of ownership — describe specific details that identify the item as yours",
            example = "It has a blue cover case and a cat sticker on the back. Serial number is XYZ123.",
            requiredMode = Schema.RequiredMode.REQUIRED
    )
    @NotBlank(message = "Proof or description of claim is required")
    private String description;
}
