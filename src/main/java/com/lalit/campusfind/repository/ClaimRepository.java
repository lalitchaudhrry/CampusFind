package com.lalit.campusfind.repository;

import com.lalit.campusfind.entity.Claim;
import com.lalit.campusfind.entity.ClaimStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ClaimRepository extends JpaRepository<Claim, Long> {

    @EntityGraph(attributePaths = {"foundItem.user", "claimant"})
    List<Claim> findByFoundItemUserEmailOrderByIdDesc(String finderEmail);

    @EntityGraph(attributePaths = {"foundItem.user", "claimant"})
    List<Claim> findByClaimantEmailOrderByIdDesc(String claimantEmail);

    List<Claim> findByFoundItemIdAndStatus(Long foundItemId, ClaimStatus status);

    Optional<Claim> findByFoundItemIdAndClaimantEmail(Long foundItemId, String email);

    void deleteByFoundItemId(Long foundItemId);

    List<Claim> findByLostItemId(Long lostItemId);
}
