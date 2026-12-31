package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.ClaimRequest;
import com.lalit.campusfind.dto.ClaimResponse;
import com.lalit.campusfind.entity.*;
import com.lalit.campusfind.exception.ApiException;
import com.lalit.campusfind.repository.ClaimRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final FoundItemService foundItemService;
    private final LostItemService lostItemService;
    private final UserService userService;

    public ClaimResponse create(Long foundItemId, ClaimRequest request, String email) {
        FoundItem item = foundItemService.getItem(foundItemId);
        if (item.belongsTo(email)) {
            throw ApiException.conflict("You posted this item, so you can't claim it");
        }
        if (!item.isOpen()) {
            throw ApiException.conflict("This item is already back with its owner");
        }
        if (claimRepository.findByFoundItemIdAndClaimantEmail(foundItemId, email).isPresent()) {
            throw ApiException.conflict("You already claimed this item");
        }
        LostItem lost = request.lostItemId() == null ? null : lostItemService.getOwnItem(request.lostItemId(), email);
        Claim claim = claimRepository.save(Claim.builder()
                .foundItem(item)
                .claimant(userService.getUser(email))
                .lostItem(lost)
                .answer(request.answer().strip())
                .status(ClaimStatus.PENDING)
                .build());
        return ClaimResponse.from(claim, email);
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getReceived(String email) {
        return claimRepository.findByFoundItemUserEmailOrderByIdDesc(email).stream()
                .map(claim -> ClaimResponse.from(claim, email)).toList();
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getMade(String email) {
        return claimRepository.findByClaimantEmailOrderByIdDesc(email).stream()
                .map(claim -> ClaimResponse.from(claim, email)).toList();
    }

    /** Closes both reports, rejects the other claims, and lets the two people see each other's contact. */
    public ClaimResponse accept(Long id, String email) {
        Claim claim = getPending(id, email);
        FoundItem item = claim.getFoundItem();
        claimRepository.findByFoundItemIdAndStatus(item.getId(), ClaimStatus.PENDING)
                .forEach(other -> other.setStatus(ClaimStatus.REJECTED));
        claim.setStatus(ClaimStatus.ACCEPTED);
        item.setStatus(ItemStatus.RETURNED);
        if (claim.getLostItem() != null) {
            claim.getLostItem().setStatus(ItemStatus.RETURNED);
        }
        return ClaimResponse.from(claim, email);
    }

    public ClaimResponse reject(Long id, String email) {
        Claim claim = getPending(id, email);
        claim.setStatus(ClaimStatus.REJECTED);
        return ClaimResponse.from(claim, email);
    }

    private Claim getPending(Long id, String email) {
        Claim claim = claimRepository.findById(id).orElseThrow(() -> ApiException.notFound("Claim not found"));
        if (!claim.getFoundItem().belongsTo(email)) {
            throw ApiException.forbidden("Only the person who found the item can decide");
        }
        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw ApiException.conflict("This claim is already decided");
        }
        return claim;
    }
}
