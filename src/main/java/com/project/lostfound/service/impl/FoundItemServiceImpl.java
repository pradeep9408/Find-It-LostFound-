package com.project.lostfound.service.impl;

import com.project.lostfound.dto.FoundItemRequest;
import com.project.lostfound.dto.FoundItemResponse;
import com.project.lostfound.dto.ImageResponse;
import com.project.lostfound.entity.FoundItem;
import com.project.lostfound.entity.User;
import com.project.lostfound.enums.FoundItemStatus;
import com.project.lostfound.repository.FoundItemRepository;
import com.project.lostfound.repository.UserRepository;
import com.project.lostfound.service.FoundItemService;
import com.project.lostfound.service.ImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FoundItemServiceImpl implements FoundItemService {

    private final FoundItemRepository foundItemRepository;
    private final UserRepository userRepository;
    private final ImageService imageService;

    @Override
    public FoundItemResponse createFoundItem(FoundItemRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        FoundItem foundItem = FoundItem.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .locationFound(request.getLocationFound())
                .dateFound(request.getDateFound())
                .status(FoundItemStatus.AVAILABLE)
                .user(user)
                .build();

        FoundItem savedItem = foundItemRepository.save(foundItem);
        return mapToResponse(savedItem, Collections.emptyList());
    }

    @Override
    public List<FoundItemResponse> getAllFoundItems() {
        return foundItemRepository.findAll()
                .stream()
                .map(item -> {
                    List<ImageResponse> images = imageService.getImagesForFoundItem(item.getId());
                    return mapToResponse(item, images);
                })
                .collect(Collectors.toList());
    }

    @Override
    public FoundItemResponse getFoundItemById(Long id) {
        FoundItem item = foundItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Found item not found with ID: " + id));
        List<ImageResponse> images = imageService.getImagesForFoundItem(id);
        return mapToResponse(item, images);
    }

    @Override
    public FoundItemResponse updateFoundItem(Long id, FoundItemRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        FoundItem item = foundItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Found item not found with ID: " + id));

        if (!item.getUser().getId().equals(user.getId()) && !user.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("You are not authorized to update this item");
        }

        item.setTitle(request.getTitle());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setLocationFound(request.getLocationFound());
        item.setDateFound(request.getDateFound());

        FoundItem updatedItem = foundItemRepository.save(item);
        List<ImageResponse> images = imageService.getImagesForFoundItem(id);
        return mapToResponse(updatedItem, images);
    }

    @Override
    @Transactional
    public void deleteFoundItem(Long id, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        FoundItem item = foundItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Found item not found with ID: " + id));

        if (!item.getUser().getId().equals(user.getId()) && !user.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("You are not authorized to delete this item");
        }

        // Delete all S3 images before deleting the item
        imageService.deleteAllImagesForFoundItem(id);

        foundItemRepository.delete(item);
    }

    private FoundItemResponse mapToResponse(FoundItem item, List<ImageResponse> images) {
        return FoundItemResponse.builder()
                .id(item.getId())
                .title(item.getTitle())
                .description(item.getDescription())
                .category(item.getCategory())
                .locationFound(item.getLocationFound())
                .dateFound(item.getDateFound())
                .status(item.getStatus())
                .createdAt(item.getCreatedAt())
                .updatedAt(item.getUpdatedAt())
                .userId(item.getUser().getId())
                .userEmail(item.getUser().getEmail())
                .images(images)
                .build();
    }
}
