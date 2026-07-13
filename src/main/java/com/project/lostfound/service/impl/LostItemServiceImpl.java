package com.project.lostfound.service.impl;

import com.project.lostfound.dto.ImageResponse;
import com.project.lostfound.dto.LostItemRequest;
import com.project.lostfound.dto.LostItemResponse;
import com.project.lostfound.entity.LostItem;
import com.project.lostfound.entity.User;
import com.project.lostfound.enums.LostItemStatus;
import com.project.lostfound.repository.LostItemRepository;
import com.project.lostfound.repository.UserRepository;
import com.project.lostfound.service.ImageService;
import com.project.lostfound.service.LostItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LostItemServiceImpl implements LostItemService {

    private final LostItemRepository lostItemRepository;
    private final UserRepository userRepository;
    private final ImageService imageService;

    @Override
    public LostItemResponse createLostItem(LostItemRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        LostItem lostItem = LostItem.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .locationLost(request.getLocationLost())
                .dateLost(request.getDateLost())
                .status(LostItemStatus.OPEN)
                .user(user)
                .build();

        LostItem savedItem = lostItemRepository.save(lostItem);
        return mapToResponse(savedItem, Collections.emptyList());
    }

    @Override
    public List<LostItemResponse> getAllLostItems() {
        return lostItemRepository.findAll()
                .stream()
                .map(item -> {
                    List<ImageResponse> images = imageService.getImagesForLostItem(item.getId());
                    return mapToResponse(item, images);
                })
                .collect(Collectors.toList());
    }

    @Override
    public LostItemResponse getLostItemById(Long id) {
        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lost item not found with ID: " + id));
        List<ImageResponse> images = imageService.getImagesForLostItem(id);
        return mapToResponse(item, images);
    }

    @Override
    public LostItemResponse updateLostItem(Long id, LostItemRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lost item not found with ID: " + id));

        if (!item.getUser().getId().equals(user.getId()) && !user.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("You are not authorized to update this item");
        }

        item.setTitle(request.getTitle());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setLocationLost(request.getLocationLost());
        item.setDateLost(request.getDateLost());

        LostItem updatedItem = lostItemRepository.save(item);
        List<ImageResponse> images = imageService.getImagesForLostItem(id);
        return mapToResponse(updatedItem, images);
    }

    @Override
    @Transactional
    public void deleteLostItem(Long id, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lost item not found with ID: " + id));

        if (!item.getUser().getId().equals(user.getId()) && !user.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("You are not authorized to delete this item");
        }

        // Delete all S3 images before deleting the item
        imageService.deleteAllImagesForLostItem(id);

        lostItemRepository.delete(item);
    }

    private LostItemResponse mapToResponse(LostItem item, List<ImageResponse> images) {
        return LostItemResponse.builder()
                .id(item.getId())
                .title(item.getTitle())
                .description(item.getDescription())
                .category(item.getCategory())
                .locationLost(item.getLocationLost())
                .dateLost(item.getDateLost())
                .status(item.getStatus())
                .createdAt(item.getCreatedAt())
                .updatedAt(item.getUpdatedAt())
                .userId(item.getUser().getId())
                .userEmail(item.getUser().getEmail())
                .images(images)
                .build();
    }
}
