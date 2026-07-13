package com.project.lostfound.service;

import com.project.lostfound.dto.ImageResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ImageService {

    List<ImageResponse> uploadImagesForLostItem(Long lostItemId, List<MultipartFile> files, String userEmail);

    List<ImageResponse> uploadImagesForFoundItem(Long foundItemId, List<MultipartFile> files, String userEmail);

    List<ImageResponse> getImagesForLostItem(Long lostItemId);

    List<ImageResponse> getImagesForFoundItem(Long foundItemId);

    void deleteImage(Long imageId, String userEmail);

    void deleteAllImagesForLostItem(Long lostItemId);

    void deleteAllImagesForFoundItem(Long foundItemId);
}
