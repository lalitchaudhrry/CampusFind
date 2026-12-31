package com.lalit.campusfind.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/** "That is mine": sent to the person who found an item, who accepts or rejects it. */
@Entity
@Table(name = "claims", uniqueConstraints = @UniqueConstraint(columnNames = {"found_item_id", "claimant_id"}))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Claim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "found_item_id")
    private FoundItem foundItem;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "claimant_id")
    private User claimant;

    /** The claimant's own lost report, if they had one. It closes when the claim is accepted. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lost_item_id")
    private LostItem lostItem;

    @Column(length = 500)
    private String answer;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private ClaimStatus status;

    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }
}
