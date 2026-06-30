package com.project.lostfound.service.impl;

import com.project.lostfound.dto.ClaimRequestDto;
import com.project.lostfound.dto.ClaimResponseDto;
import com.project.lostfound.entity.ClaimRequest;
import com.project.lostfound.entity.FoundItem;
import com.project.lostfound.entity.LostItem;
import com.project.lostfound.entity.User;
import com.project.lostfound.enums.ClaimStatus;
import com.project.lostfound.enums.FoundItemStatus;
import com.project.lostfound.enums.LostItemStatus;
import com.project.lostfound.enums.Role;
import com.project.lostfound.exception.InvalidRequestException;
import com.project.lostfound.exception.ResourceNotFoundException;
import com.project.lostfound.repository.ClaimRequestRepository;
import com.project.lostfound.repository.FoundItemRepository;
import com.project.lostfound.repository.LostItemRepository;
import com.project.lostfound.repository.UserRepository;
import com.project.lostfound.service.ClaimRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ClaimRequestServiceImpl implements ClaimRequestService {

    private final ClaimRequestRepository claimRepository;
    private final UserRepository userRepository;
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;

    @Override
    public ClaimResponseDto submitClaim(ClaimRequestDto request, String userEmail) {
        User claimant = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        if (request.getLostItemId() == null && request.getFoundItemId() == null) {
            throw new InvalidRequestException("Either lostItemId or foundItemId must be specified to make a claim");
        }

        LostItem lostItem = null;
        if (request.getLostItemId() != null) {
            lostItem = lostItemRepository.findById(request.getLostItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Lost item not found with ID: " + request.getLostItemId()));
            if (lostItem.getStatus() != LostItemStatus.OPEN) {
                throw new InvalidRequestException("Lost item is no longer available for claim");
            }
        }

        FoundItem foundItem = null;
        if (request.getFoundItemId() != null) {
            foundItem = foundItemRepository.findById(request.getFoundItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Found item not found with ID: " + request.getFoundItemId()));
            if (foundItem.getStatus() != FoundItemStatus.AVAILABLE) {
                throw new InvalidRequestException("Found item is no longer available for claim");
            }
        }

        ClaimRequest claim = ClaimRequest.builder()
                .claimant(claimant)
                .lostItem(lostItem)
                .foundItem(foundItem)
                .description(request.getDescription())
                .status(ClaimStatus.PENDING)
                .build();

        ClaimRequest savedClaim = claimRepository.save(claim);
        return mapToResponse(savedClaim);
    }

    @Override
    public List<ClaimResponseDto> getClaims(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        // Admin can view all claims, normal users only see their own claims
        if (user.getRole() == Role.ADMIN) {
            return claimRepository.findAll()
                    .stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        } else {
            return claimRepository.findByClaimant(user)
                    .stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        }
    }

    @Override
    public ClaimResponseDto approveClaim(Long id, String adminEmail) {
        ClaimRequest claim = claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Claim request not found with ID: " + id));

        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new InvalidRequestException("Claim request is already processed and is " + claim.getStatus());
        }

        // Approve the claim
        claim.setStatus(ClaimStatus.APPROVED);

        // Update the item status
        if (claim.getLostItem() != null) {
            LostItem lostItem = claim.getLostItem();
            lostItem.setStatus(LostItemStatus.CLAIMED);
            lostItemRepository.save(lostItem);
            
            // Auto-reject other pending claims on this same lost item
            rejectOtherClaimsForLostItem(lostItem.getId(), claim.getId());
        }

        if (claim.getFoundItem() != null) {
            FoundItem foundItem = claim.getFoundItem();
            foundItem.setStatus(FoundItemStatus.CLAIMED);
            foundItemRepository.save(foundItem);
            
            // Auto-reject other pending claims on this same found item
            rejectOtherClaimsForFoundItem(foundItem.getId(), claim.getId());
        }

        ClaimRequest updatedClaim = claimRepository.save(claim);
        return mapToResponse(updatedClaim);
    }

    @Override
    public ClaimResponseDto rejectClaim(Long id, String adminEmail) {
        ClaimRequest claim = claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Claim request not found with ID: " + id));

        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new InvalidRequestException("Claim request is already processed and is " + claim.getStatus());
        }

        claim.setStatus(ClaimStatus.REJECTED);
        ClaimRequest updatedClaim = claimRepository.save(claim);
        return mapToResponse(updatedClaim);
    }

    private void rejectOtherClaimsForLostItem(Long lostItemId, Long approvedClaimId) {
        List<ClaimRequest> claims = claimRepository.findAll().stream()
                .filter(c -> c.getLostItem() != null && c.getLostItem().getId().equals(lostItemId)
                        && !c.getId().equals(approvedClaimId) && c.getStatus() == ClaimStatus.PENDING)
                .collect(Collectors.toList());

        for (ClaimRequest c : claims) {
            c.setStatus(ClaimStatus.REJECTED);
            claimRepository.save(c);
        }
    }

    private void rejectOtherClaimsForFoundItem(Long foundItemId, Long approvedClaimId) {
        List<ClaimRequest> claims = claimRepository.findAll().stream()
                .filter(c -> c.getFoundItem() != null && c.getFoundItem().getId().equals(foundItemId)
                        && !c.getId().equals(approvedClaimId) && c.getStatus() == ClaimStatus.PENDING)
                .collect(Collectors.toList());

        for (ClaimRequest c : claims) {
            c.setStatus(ClaimStatus.REJECTED);
            claimRepository.save(c);
        }
    }

    private ClaimResponseDto mapToResponse(ClaimRequest claim) {
        return ClaimResponseDto.builder()
                .id(claim.getId())
                .claimantId(claim.getClaimant().getId())
                .claimantEmail(claim.getClaimant().getEmail())
                .lostItemId(claim.getLostItem() != null ? claim.getLostItem().getId() : null)
                .foundItemId(claim.getFoundItem() != null ? claim.getFoundItem().getId() : null)
                .description(claim.getDescription())
                .status(claim.getStatus())
                .createdAt(claim.getCreatedAt())
                .build();
    }
}
