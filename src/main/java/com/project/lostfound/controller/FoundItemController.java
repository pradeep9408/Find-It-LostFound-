package com.project.lostfound.controller;

import com.project.lostfound.dto.FoundItemRequest;
import com.project.lostfound.dto.FoundItemResponse;
import com.project.lostfound.service.FoundItemService;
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
@RequestMapping("/api/found-items")
@RequiredArgsConstructor
@Tag(name = "Found Items", description = "Report and manage found item listings")
@SecurityRequirement(name = "bearerAuth")
public class FoundItemController {

    private final FoundItemService foundItemService;

    @Operation(
            summary = "Report a found item",
            description = "Creates a new found item report. The item is linked to the authenticated user."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Found item created",
                    content = @Content(schema = @Schema(implementation = FoundItemResponse.class))),
            @ApiResponse(responseCode = "400", description = "Validation error", content = @Content),
            @ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content)
    })
    @PostMapping
    public ResponseEntity<FoundItemResponse> createFoundItem(
            @Valid @RequestBody FoundItemRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(foundItemService.createFoundItem(request, principal.getName()));
    }

    @Operation(
            summary = "Get all found items",
            description = "Returns a list of all found item reports across the platform."
    )
    @ApiResponse(responseCode = "200", description = "List of found items returned")
    @GetMapping
    public ResponseEntity<List<FoundItemResponse>> getAllFoundItems() {
        return ResponseEntity.ok(foundItemService.getAllFoundItems());
    }

    @Operation(
            summary = "Get a found item by ID",
            description = "Returns a single found item by its ID."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Found item found",
                    content = @Content(schema = @Schema(implementation = FoundItemResponse.class))),
            @ApiResponse(responseCode = "404", description = "Found item not found", content = @Content)
    })
    @GetMapping("/{id}")
    public ResponseEntity<FoundItemResponse> getFoundItemById(
            @Parameter(description = "ID of the found item", required = true, example = "1")
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(foundItemService.getFoundItemById(id));
    }

    @Operation(
            summary = "Update a found item",
            description = "Updates an existing found item. Only the owner or an ADMIN can update."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Found item updated",
                    content = @Content(schema = @Schema(implementation = FoundItemResponse.class))),
            @ApiResponse(responseCode = "403", description = "Not the owner or admin", content = @Content),
            @ApiResponse(responseCode = "404", description = "Found item not found", content = @Content)
    })
    @PutMapping("/{id}")
    public ResponseEntity<FoundItemResponse> updateFoundItem(
            @Parameter(description = "ID of the found item to update", required = true, example = "1")
            @PathVariable Long id,
            @Valid @RequestBody FoundItemRequest request,
            Principal principal
    ) {
        return ResponseEntity.ok(foundItemService.updateFoundItem(id, request, principal.getName()));
    }

    @Operation(
            summary = "Delete a found item",
            description = "Deletes a found item permanently. Only the owner or an ADMIN can delete."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Found item deleted",
                    content = @Content(schema = @Schema(example = "Found item deleted successfully"))),
            @ApiResponse(responseCode = "403", description = "Not the owner or admin", content = @Content),
            @ApiResponse(responseCode = "404", description = "Found item not found", content = @Content)
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteFoundItem(
            @Parameter(description = "ID of the found item to delete", required = true, example = "1")
            @PathVariable Long id,
            Principal principal
    ) {
        foundItemService.deleteFoundItem(id, principal.getName());
        return ResponseEntity.ok("Found item deleted successfully");
    }
}
