package com.project.lostfound.service.impl;

import com.project.lostfound.dto.ImageResponse;
import com.project.lostfound.entity.FoundItem;
import com.project.lostfound.entity.ItemImage;
import com.project.lostfound.entity.LostItem;
import com.project.lostfound.entity.User;
import com.project.lostfound.exception.InvalidRequestException;
import com.project.lostfound.exception.ResourceNotFoundException;
import com.project.lostfound.repository.FoundItemRepository;
import com.project.lostfound.repository.ItemImageRepository;
import com.project.lostfound.repository.LostItemRepository;
import com.project.lostfound.repository.UserRepository;
import com.project.lostfound.service.EncryptionService;
import com.project.lostfound.service.ImageService;
import com.project.lostfound.service.S3Service;
import com.project.lostfound.util.ImageValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ImageServiceImpl implements ImageService {

    private final ItemImageRepository imageRepository;
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final UserRepository userRepository;
    private final S3Service s3Service;
    private final EncryptionService encryptionService;

    // ── Upload ───────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public List<ImageResponse> uploadImagesForLostItem(Long lostItemId,
                                                       List<MultipartFile> files,
                                                       String userEmail) {
        LostItem item = lostItemRepository.findById(lostItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Lost item not found: " + lostItemId));

        checkOwnershipOrAdmin(item.getUser().getEmail(), userEmail);

        int existing = (int) imageRepository.countByLostItemId(lostItemId);
        ImageValidator.validate(files, existing);

        List<ImageResponse> responses = new ArrayList<>();
        for (MultipartFile file : files) {
            String objectKey       = s3Service.uploadFile(file);
            String encryptedKey    = encryptionService.encrypt(objectKey);

            ItemImage image = ItemImage.builder()
                    .encryptedObjectKey(encryptedKey)
                    .originalFileName(file.getOriginalFilename())
                    .contentType(file.getContentType())
                    .fileSize(file.getSize())
                    .lostItem(item)
                    .build();

            ItemImage saved = imageRepository.save(image);
            responses.add(toResponse(saved, objectKey));
        }
        return responses;
    }

    @Override
    @Transactional
    public List<ImageResponse> uploadImagesForFoundItem(Long foundItemId,
                                                        List<MultipartFile> files,
                                                        String userEmail) {
        FoundItem item = foundItemRepository.findById(foundItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Found item not found: " + foundItemId));

        checkOwnershipOrAdmin(item.getUser().getEmail(), userEmail);

        int existing = (int) imageRepository.countByFoundItemId(foundItemId);
        ImageValidator.validate(files, existing);

        List<ImageResponse> responses = new ArrayList<>();
        for (MultipartFile file : files) {
            String objectKey       = s3Service.uploadFile(file);
            String encryptedKey    = encryptionService.encrypt(objectKey);

            ItemImage image = ItemImage.builder()
                    .encryptedObjectKey(encryptedKey)
                    .originalFileName(file.getOriginalFilename())
                    .contentType(file.getContentType())
                    .fileSize(file.getSize())
                    .foundItem(item)
                    .build();

            ItemImage saved = imageRepository.save(image);
            responses.add(toResponse(saved, objectKey));
        }
        return responses;
    }

    // ── Read ─────────────────────────────────────────────────────────────────

    @Override
    public List<ImageResponse> getImagesForLostItem(Long lostItemId) {
        return imageRepository.findByLostItemId(lostItemId)
                .stream()
                .map(this::toResponseDecrypted)
                .collect(Collectors.toList());
    }

    @Override
    public List<ImageResponse> getImagesForFoundItem(Long foundItemId) {
        return imageRepository.findByFoundItemId(foundItemId)
                .stream()
                .map(this::toResponseDecrypted)
                .collect(Collectors.toList());
    }

    // ── Delete ───────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public void deleteImage(Long imageId, String userEmail) {
        ItemImage image = imageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found: " + imageId));

        // Determine owner email
        String ownerEmail = null;
        if (image.getLostItem() != null) ownerEmail = image.getLostItem().getUser().getEmail();
        if (image.getFoundItem() != null) ownerEmail = image.getFoundItem().getUser().getEmail();

        checkOwnershipOrAdmin(ownerEmail, userEmail);

        String objectKey = encryptionService.decrypt(image.getEncryptedObjectKey());
        s3Service.deleteFile(objectKey);
        imageRepository.delete(image);
    }

    @Override
    @Transactional
    public void deleteAllImagesForLostItem(Long lostItemId) {
        List<ItemImage> images = imageRepository.findByLostItemId(lostItemId);
        deleteImagesFromS3AndDb(images);
    }

    @Override
    @Transactional
    public void deleteAllImagesForFoundItem(Long foundItemId) {
        List<ItemImage> images = imageRepository.findByFoundItemId(foundItemId);
        deleteImagesFromS3AndDb(images);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private void deleteImagesFromS3AndDb(List<ItemImage> images) {
        for (ItemImage image : images) {
            try {
                String objectKey = encryptionService.decrypt(image.getEncryptedObjectKey());
                s3Service.deleteFile(objectKey);
            } catch (Exception e) {
                // Log but don't block deletion — the S3 object may already be gone
                System.err.println("Warning: could not delete S3 object for image " + image.getId());
            }
        }
        imageRepository.deleteAll(images);
    }

    private void checkOwnershipOrAdmin(String ownerEmail, String callerEmail) {
        User caller = userRepository.findByEmail(callerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + callerEmail));
        if (!callerEmail.equals(ownerEmail) && !caller.getRole().name().equals("ADMIN")) {
            throw new InvalidRequestException("You are not authorised to modify images for this item.");
        }
    }

    /** Decrypt the key, generate a pre-signed URL, build the response. */
    private ImageResponse toResponseDecrypted(ItemImage image) {
        String objectKey = encryptionService.decrypt(image.getEncryptedObjectKey());
        return toResponse(image, objectKey);
    }

    private ImageResponse toResponse(ItemImage image, String objectKey) {
        String presignedUrl = s3Service.generatePresignedUrl(objectKey);
        return ImageResponse.builder()
                .id(image.getId())
                .imageUrl(presignedUrl)
                .originalFileName(image.getOriginalFileName())
                .contentType(image.getContentType())
                .fileSize(image.getFileSize())
                .uploadedAt(image.getUploadedAt())
                .build();
    }
}
