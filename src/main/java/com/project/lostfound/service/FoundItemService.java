package com.project.lostfound.service;

import com.project.lostfound.dto.FoundItemRequest;
import com.project.lostfound.dto.FoundItemResponse;

import java.util.List;

public interface FoundItemService {

    FoundItemResponse createFoundItem(FoundItemRequest request, String userEmail);

    List<FoundItemResponse> getAllFoundItems();

    FoundItemResponse getFoundItemById(Long id);

    FoundItemResponse updateFoundItem(Long id, FoundItemRequest request, String userEmail);

    void deleteFoundItem(Long id, String userEmail);
}
