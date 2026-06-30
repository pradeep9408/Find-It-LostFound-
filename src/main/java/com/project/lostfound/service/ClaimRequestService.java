package com.project.lostfound.service;

import com.project.lostfound.dto.ClaimRequestDto;
import com.project.lostfound.dto.ClaimResponseDto;

import java.util.List;

public interface ClaimRequestService {

    ClaimResponseDto submitClaim(ClaimRequestDto request, String userEmail);

    List<ClaimResponseDto> getClaims(String userEmail);

    ClaimResponseDto approveClaim(Long id, String adminEmail);

    ClaimResponseDto rejectClaim(Long id, String adminEmail);
}
