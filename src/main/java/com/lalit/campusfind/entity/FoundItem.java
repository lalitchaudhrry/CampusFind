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
        name = "found_items"
)
public class FoundItem {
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
    private String locationFound;
    private LocalDate dateFound;
    private String imageUrl;
    private String status;
    @ManyToOne
    @JoinColumn(
            name = "user_id"
    )
    private User user;

    @Generated
    public static FoundItemBuilder builder() {
        return new FoundItemBuilder();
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
    public String getLocationFound() {
        return this.locationFound;
    }

    @Generated
    public LocalDate getDateFound() {
        return this.dateFound;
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
    public void setLocationFound(final String locationFound) {
        this.locationFound = locationFound;
    }

    @Generated
    public void setDateFound(final LocalDate dateFound) {
        this.dateFound = dateFound;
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
    public FoundItem() {
    }

    @Generated
    public FoundItem(final Long id, final String itemName, final String description, final String locationFound, final LocalDate dateFound, final String imageUrl, final String status, final User user) {
        this.id = id;
        this.itemName = itemName;
        this.description = description;
        this.locationFound = locationFound;
        this.dateFound = dateFound;
        this.imageUrl = imageUrl;
        this.status = status;
        this.user = user;
    }

    @Generated
    public static class FoundItemBuilder {
        @Generated
        private Long id;
        @Generated
        private String itemName;
        @Generated
        private String description;
        @Generated
        private String locationFound;
        @Generated
        private LocalDate dateFound;
        @Generated
        private String imageUrl;
        @Generated
        private String status;
        @Generated
        private User user;

        @Generated
        FoundItemBuilder() {
        }

        @Generated
        public FoundItemBuilder id(final Long id) {
            this.id = id;
            return this;
        }

        @Generated
        public FoundItemBuilder itemName(final String itemName) {
            this.itemName = itemName;
            return this;
        }

        @Generated
        public FoundItemBuilder description(final String description) {
            this.description = description;
            return this;
        }

        @Generated
        public FoundItemBuilder locationFound(final String locationFound) {
            this.locationFound = locationFound;
            return this;
        }

        @Generated
        public FoundItemBuilder dateFound(final LocalDate dateFound) {
            this.dateFound = dateFound;
            return this;
        }

        @Generated
        public FoundItemBuilder imageUrl(final String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        @Generated
        public FoundItemBuilder status(final String status) {
            this.status = status;
            return this;
        }

        @Generated
        public FoundItemBuilder user(final User user) {
            this.user = user;
            return this;
        }

        @Generated
        public FoundItem build() {
            return new FoundItem(this.id, this.itemName, this.description, this.locationFound, this.dateFound, this.imageUrl, this.status, this.user);
        }

        @Generated
        public String toString() {
            Long var10000 = this.id;
            return "FoundItem.FoundItemBuilder(id=" + var10000 + ", itemName=" + this.itemName + ", description=" + this.description + ", locationFound=" + this.locationFound + ", dateFound=" + String.valueOf(this.dateFound) + ", imageUrl=" + this.imageUrl + ", status=" + this.status + ", user=" + String.valueOf(this.user) + ")";
        }
    }
}