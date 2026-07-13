package com.project.lostfound.controller;

import com.project.lostfound.dto.ImageResponse;
import com.project.lostfound.service.ImageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Images", description = "Upload and manage item images (S3 + AES encrypted)")
@SecurityRequirement(name = "bearerAuth")
public class ImageController {

    private final ImageService imageService;

    // ── Lost Item Images ──────────────────────────────────────────────────────

    @Operation(summary = "Upload images for a lost item (max 3, multipart/form-data)")
    @PostMapping(value = "/api/lost-items/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<ImageResponse>> uploadLostItemImages(
            @PathVariable Long id,
            @RequestPart("files") List<MultipartFile> files,
            Principal principal
    ) {
        return ResponseEntity.ok(
                imageService.uploadImagesForLostItem(id, files, principal.getName())
        );
    }

    @Operation(summary = "Get all images for a lost item")
    @GetMapping("/api/lost-items/{id}/images")
    public ResponseEntity<List<ImageResponse>> getLostItemImages(@PathVariable Long id) {
        return ResponseEntity.ok(imageService.getImagesForLostItem(id));
    }

    // ── Found Item Images ─────────────────────────────────────────────────────

    @Operation(summary = "Upload images for a found item (max 3, multipart/form-data)")
    @PostMapping(value = "/api/found-items/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<ImageResponse>> uploadFoundItemImages(
            @PathVariable Long id,
            @RequestPart("files") List<MultipartFile> files,
            Principal principal
    ) {
        return ResponseEntity.ok(
                imageService.uploadImagesForFoundItem(id, files, principal.getName())
        );
    }

    @Operation(summary = "Get all images for a found item")
    @GetMapping("/api/found-items/{id}/images")
    public ResponseEntity<List<ImageResponse>> getFoundItemImages(@PathVariable Long id) {
        return ResponseEntity.ok(imageService.getImagesForFoundItem(id));
    }

    // ── Single Image Delete ───────────────────────────────────────────────────

    @Operation(summary = "Delete a single image by its ID")
    @DeleteMapping("/api/images/{imageId}")
    public ResponseEntity<String> deleteImage(
            @PathVariable Long imageId,
            Principal principal
    ) {
        imageService.deleteImage(imageId, principal.getName());
        return ResponseEntity.ok("Image deleted successfully");
    }
}
