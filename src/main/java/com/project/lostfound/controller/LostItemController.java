package com.project.lostfound.controller;

import com.project.lostfound.dto.LostItemRequest;
import com.project.lostfound.dto.LostItemResponse;
import com.project.lostfound.service.LostItemService;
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
@RequestMapping("/api/lost-items")
@RequiredArgsConstructor
@Tag(name = "Lost Items", description = "Report and manage lost item listings")
@SecurityRequirement(name = "bearerAuth")
public class LostItemController {

    private final LostItemService lostItemService;

    @Operation(
            summary = "Report a lost item",
            description = "Creates a new lost item report. The item is linked to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lost item created",
                    content = @Content(schema = @Schema(implementation = LostItemResponse.class))),
            @ApiResponse(responseCode = "400", description = "Validation error", content = @Content),
            @ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content)
    })
    @PostMapping
    public ResponseEntity<LostItemResponse> createLostItem(
            @Valid @RequestBody LostItemRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(lostItemService.createLostItem(request, principal.getName()));
    }

    @Operation(
            summary = "Get all lost items",
            description = "Returns a list of all lost item reports across the platform."
    )
    @ApiResponse(responseCode = "200", description = "List of lost items returned")
    @GetMapping
    public ResponseEntity<List<LostItemResponse>> getAllLostItems() {
        return ResponseEntity.ok(lostItemService.getAllLostItems());
    }

    @Operation(
            summary = "Get a lost item by ID",
            description = "Returns a single lost item by its ID."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lost item found",
                    content = @Content(schema = @Schema(implementation = LostItemResponse.class))),
            @ApiResponse(responseCode = "404", description = "Lost item not found", content = @Content)
    })
    @GetMapping("/{id}")
    public ResponseEntity<LostItemResponse> getLostItemById(
            @Parameter(description = "ID of the lost item", required = true, example = "1")
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(lostItemService.getLostItemById(id));
    }

    @Operation(
            summary = "Update a lost item",
            description = "Updates an existing lost item. Only the owner or an ADMIN can update."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lost item updated",
                    content = @Content(schema = @Schema(implementation = LostItemResponse.class))),
            @ApiResponse(responseCode = "403", description = "Not the owner or admin", content = @Content),
            @ApiResponse(responseCode = "404", description = "Lost item not found", content = @Content)
    })
    @PutMapping("/{id}")
    public ResponseEntity<LostItemResponse> updateLostItem(
            @Parameter(description = "ID of the lost item to update", required = true, example = "1")
            @PathVariable Long id,
            @Valid @RequestBody LostItemRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(lostItemService.updateLostItem(id, request, principal.getName()));
    }

    @Operation(
            summary = "Delete a lost item",
            description = "Deletes a lost item permanently. Only the owner or an ADMIN can delete."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lost item deleted",
                    content = @Content(schema = @Schema(example = "Lost item deleted successfully"))),
            @ApiResponse(responseCode = "403", description = "Not the owner or admin", content = @Content),
            @ApiResponse(responseCode = "404", description = "Lost item not found", content = @Content)
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteLostItem(
            @Parameter(description = "ID of the lost item to delete", required = true, example = "1")
            @PathVariable Long id,
            Principal principal
    ) {
        lostItemService.deleteLostItem(id, principal.getName());
        return ResponseEntity.ok("Lost item deleted successfully");
    }
}
