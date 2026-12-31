package com.lalit.campusfind.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** The fields that lost and found items share. Each has its own table. */
@MappedSuperclass
@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
public abstract class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String itemName;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Category category;

    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private ItemStatus status;

    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }

    public abstract String getLocation();

    public abstract LocalDate getDate();

    public boolean belongsTo(String email) {
        return user.getEmail().equalsIgnoreCase(email);
    }

    public boolean isOpen() {
        return status == ItemStatus.OPEN;
    }
}
