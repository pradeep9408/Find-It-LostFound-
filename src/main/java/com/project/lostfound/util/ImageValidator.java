package com.project.lostfound.util;

import com.project.lostfound.exception.InvalidRequestException;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Stateless utility for validating image uploads.
 * Rules: max 3 images, allowed types jpg/jpeg/png/webp, max 5 MB each.
 */
public final class ImageValidator {

    public static final int MAX_IMAGES        = 3;
    public static final long MAX_FILE_SIZE    = 5 * 1024 * 1024L; // 5 MB

    private static final List<String> ALLOWED_TYPES = List.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp"
    );

    private ImageValidator() {}

    /**
     * Validates a batch of files for an upload request.
     *
     * @param files         files to validate
     * @param existingCount how many images are already attached to the item
     */
    public static void validate(List<MultipartFile> files, int existingCount) {
        if (files == null || files.isEmpty()) return;

        if (existingCount + files.size() > MAX_IMAGES) {
            throw new InvalidRequestException(
                    "Maximum " + MAX_IMAGES + " images allowed. "
                    + "Item already has " + existingCount + " image(s)."
            );
        }

        for (MultipartFile file : files) {
            validateSingle(file);
        }
    }

    public static void validateSingle(MultipartFile file) {
        if (file.isEmpty()) {
            throw new InvalidRequestException("Uploaded file is empty.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new InvalidRequestException(
                    "File '" + file.getOriginalFilename() + "' has unsupported type '"
                    + contentType + "'. Allowed: JPG, JPEG, PNG, WEBP."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new InvalidRequestException(
                    "File '" + file.getOriginalFilename() + "' exceeds the 5 MB size limit."
            );
        }
    }
}
