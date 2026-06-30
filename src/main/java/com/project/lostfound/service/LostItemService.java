package com.project.lostfound.service;

import com.project.lostfound.dto.LostItemRequest;
import com.project.lostfound.dto.LostItemResponse;

import java.util.List;

public interface LostItemService {

    LostItemResponse createLostItem(LostItemRequest request, String userEmail);

    List<LostItemResponse> getAllLostItems();

    LostItemResponse getLostItemById(Long id);

    LostItemResponse updateLostItem(Long id, LostItemRequest request, String userEmail);

    void deleteLostItem(Long id, String userEmail);
}
