package com.lalit.campusfind.dto;

import com.lalit.campusfind.entity.*;

/** contact is the other person's details. It is null until the claim is accepted. */
public record ClaimResponse(
        Long id, ItemResponse item, String claimantName, String answer, ClaimStatus status, UserResponse contact) {

    public static ClaimResponse from(Claim claim, String viewerEmail) {
        User finder = claim.getFoundItem().getUser();
        User other = finder.getEmail().equals(viewerEmail) ? claim.getClaimant() : finder;
        return new ClaimResponse(
                claim.getId(), ItemResponse.from(claim.getFoundItem(), viewerEmail),
                claim.getClaimant().getFullName().strip().split("\\s+")[0], claim.getAnswer(), claim.getStatus(),
                claim.getStatus() == ClaimStatus.ACCEPTED ? UserResponse.from(other) : null);
    }
}
