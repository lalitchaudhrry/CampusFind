//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;
import lombok.Generated;

@Entity
@Table(
        name = "lost_items"
)
public class LostItem {
    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;
    private String itemName;
    @Column(
            length = 1000
    )
    private String description;
    private String locationLost;
    private LocalDate dateLost;
    private String imageUrl;
    private String status;
    @ManyToOne
    @JoinColumn(
            name = "user_id"
    )
    private User user;

    @Generated
    public static LostItemBuilder builder() {
        return new LostItemBuilder();
    }

    @Generated
    public Long getId() {
        return this.id;
    }

    @Generated
    public String getItemName() {
        return this.itemName;
    }

    @Generated
    public String getDescription() {
        return this.description;
    }

    @Generated
    public String getLocationLost() {
        return this.locationLost;
    }

    @Generated
    public LocalDate getDateLost() {
        return this.dateLost;
    }

    @Generated
    public String getImageUrl() {
        return this.imageUrl;
    }

    @Generated
    public String getStatus() {
        return this.status;
    }

    @Generated
    public User getUser() {
        return this.user;
    }

    @Generated
    public void setId(final Long id) {
        this.id = id;
    }

    @Generated
    public void setItemName(final String itemName) {
        this.itemName = itemName;
    }

    @Generated
    public void setDescription(final String description) {
        this.description = description;
    }

    @Generated
    public void setLocationLost(final String locationLost) {
        this.locationLost = locationLost;
    }

    @Generated
    public void setDateLost(final LocalDate dateLost) {
        this.dateLost = dateLost;
    }

    @Generated
    public void setImageUrl(final String imageUrl) {
        this.imageUrl = imageUrl;
    }

    @Generated
    public void setStatus(final String status) {
        this.status = status;
    }

    @Generated
    public void setUser(final User user) {
        this.user = user;
    }

    @Generated
    public LostItem() {
    }

    @Generated
    public LostItem(final Long id, final String itemName, final String description, final String locationLost, final LocalDate dateLost, final String imageUrl, final String status, final User user) {
        this.id = id;
        this.itemName = itemName;
        this.description = description;
        this.locationLost = locationLost;
        this.dateLost = dateLost;
        this.imageUrl = imageUrl;
        this.status = status;
        this.user = user;
    }

    @Generated
    public static class LostItemBuilder {
        @Generated
        private Long id;
        @Generated
        private String itemName;
        @Generated
        private String description;
        @Generated
        private String locationLost;
        @Generated
        private LocalDate dateLost;
        @Generated
        private String imageUrl;
        @Generated
        private String status;
        @Generated
        private User user;

        @Generated
        LostItemBuilder() {
        }

        @Generated
        public LostItemBuilder id(final Long id) {
            this.id = id;
            return this;
        }

        @Generated
        public LostItemBuilder itemName(final String itemName) {
            this.itemName = itemName;
            return this;
        }

        @Generated
        public LostItemBuilder description(final String description) {
            this.description = description;
            return this;
        }

        @Generated
        public LostItemBuilder locationLost(final String locationLost) {
            this.locationLost = locationLost;
            return this;
        }

        @Generated
        public LostItemBuilder dateLost(final LocalDate dateLost) {
            this.dateLost = dateLost;
            return this;
        }

        @Generated
        public LostItemBuilder imageUrl(final String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        @Generated
        public LostItemBuilder status(final String status) {
            this.status = status;
            return this;
        }

        @Generated
        public LostItemBuilder user(final User user) {
            this.user = user;
            return this;
        }

        @Generated
        public LostItem build() {
            return new LostItem(this.id, this.itemName, this.description, this.locationLost, this.dateLost, this.imageUrl, this.status, this.user);
        }

        @Generated
        public String toString() {
            Long var10000 = this.id;
            return "LostItem.LostItemBuilder(id=" + var10000 + ", itemName=" + this.itemName + ", description=" + this.description + ", locationLost=" + this.locationLost + ", dateLost=" + String.valueOf(this.dateLost) + ", imageUrl=" + this.imageUrl + ", status=" + this.status + ", user=" + String.valueOf(this.user) + ")";
        }
    }
}