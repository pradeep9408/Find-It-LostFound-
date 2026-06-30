package com.project.lostfound.controller;

import com.project.lostfound.dto.ClaimRequestDto;
import com.project.lostfound.dto.ClaimResponseDto;
import com.project.lostfound.service.ClaimRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/claims")
@RequiredArgsConstructor
@Tag(name = "Claims", description = "Submit and manage item claim requests")
@SecurityRequirement(name = "bearerAuth")
public class ClaimRequestController {

    private final ClaimRequestService claimService;

    @Operation(
            summary = "Submit a claim",
            description = """
                    Submit a claim for a lost or found item.
                    Provide either `lostItemId` or `foundItemId` (not both).
                    Include a detailed description as proof of ownership.
                    """
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Claim submitted successfully",
                    content = @Content(schema = @Schema(implementation = ClaimResponseDto.class))),
            @ApiResponse(responseCode = "400", description = "Validation error", content = @Content),
            @ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content)
    })
    @PostMapping
    public ResponseEntity<ClaimResponseDto> submitClaim(
            @Valid @RequestBody ClaimRequestDto request,
            Principal principal
    ) {
        return ResponseEntity.ok(claimService.submitClaim(request, principal.getName()));
    }

    @Operation(
            summary = "Get claims",
            description = """
                    Returns claims based on the caller's role:
                    - **USER** — returns only their own submitted claims.
                    - **ADMIN** — returns all claims across the platform.
                    """
    )
    @ApiResponse(responseCode = "200", description = "Claims returned")
    @GetMapping
    public ResponseEntity<List<ClaimResponseDto>> getClaims(Principal principal) {
        return ResponseEntity.ok(claimService.getClaims(principal.getName()));
    }

    @Operation(
            summary = "Approve a claim",
            description = """
                    Approves a PENDING claim request. **ADMIN only.**
                    When approved, the associated item status is updated to CLAIMED
                    and any other pending claims for that item are automatically rejected.
                    """
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Claim approved",
                    content = @Content(schema = @Schema(implementation = ClaimResponseDto.class))),
            @ApiResponse(responseCode = "403", description = "Access denied — ADMIN role required",
                    content = @Content),
            @ApiResponse(responseCode = "404", description = "Claim not found", content = @Content)
    })
    @PutMapping("/{id}/approve")
    public ResponseEntity<ClaimResponseDto> approveClaim(
            @Parameter(description = "ID of the claim to approve", required = true, example = "1")
            @PathVariable Long id,
            Principal principal
    ) {
        return ResponseEntity.ok(claimService.approveClaim(id, principal.getName()));
    }

    @Operation(
            summary = "Reject a claim",
            description = "Rejects a PENDING claim request. **ADMIN only.**"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Claim rejected",
                    content = @Content(schema = @Schema(implementation = ClaimResponseDto.class))),
            @ApiResponse(responseCode = "403", description = "Access denied — ADMIN role required",
                    content = @Content),
            @ApiResponse(responseCode = "404", description = "Claim not found", content = @Content)
    })
    @PutMapping("/{id}/reject")
    public ResponseEntity<ClaimResponseDto> rejectClaim(
            @Parameter(description = "ID of the claim to reject", required = true, example = "1")
            @PathVariable Long id,
            Principal principal
    ) {
        return ResponseEntity.ok(claimService.rejectClaim(id, principal.getName()));
    }
}
