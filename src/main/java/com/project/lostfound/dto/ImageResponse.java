package com.project.lostfound.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Metadata and signed URL for an uploaded item image")
public class ImageResponse {

    @Schema(description = "Image record ID", example = "1")
    private Long id;

    @Schema(description = "Pre-signed S3 URL valid for 1 hour")
    private String imageUrl;

    @Schema(description = "Original file name", example = "wallet.jpg")
    private String originalFileName;

    @Schema(description = "MIME type", example = "image/jpeg")
    private String contentType;

    @Schema(description = "File size in bytes", example = "204800")
    private Long fileSize;

    @Schema(description = "Upload timestamp")
    private LocalDateTime uploadedAt;
}
