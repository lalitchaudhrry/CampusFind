//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.dto;

import java.time.LocalDate;
import lombok.Generated;

public class LostItemRequest {
    private String itemName;
    private String description;
    private String locationLost;
    private LocalDate dateLost;
    private String imageUrl;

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
    public boolean equals(final Object o) {
        if (o == this) {
            return true;
        } else if (!(o instanceof LostItemRequest)) {
            return false;
        } else {
            LostItemRequest other = (LostItemRequest)o;
            if (!other.canEqual(this)) {
                return false;
            } else {
                Object this$itemName = this.getItemName();
                Object other$itemName = other.getItemName();
                if (this$itemName == null) {
                    if (other$itemName != null) {
                        return false;
                    }
                } else if (!this$itemName.equals(other$itemName)) {
                    return false;
                }

                Object this$description = this.getDescription();
                Object other$description = other.getDescription();
                if (this$description == null) {
                    if (other$description != null) {
                        return false;
                    }
                } else if (!this$description.equals(other$description)) {
                    return false;
                }

                Object this$locationLost = this.getLocationLost();
                Object other$locationLost = other.getLocationLost();
                if (this$locationLost == null) {
                    if (other$locationLost != null) {
                        return false;
                    }
                } else if (!this$locationLost.equals(other$locationLost)) {
                    return false;
                }

                Object this$dateLost = this.getDateLost();
                Object other$dateLost = other.getDateLost();
                if (this$dateLost == null) {
                    if (other$dateLost != null) {
                        return false;
                    }
                } else if (!this$dateLost.equals(other$dateLost)) {
                    return false;
                }

                Object this$imageUrl = this.getImageUrl();
                Object other$imageUrl = other.getImageUrl();
                if (this$imageUrl == null) {
                    if (other$imageUrl != null) {
                        return false;
                    }
                } else if (!this$imageUrl.equals(other$imageUrl)) {
                    return false;
                }

                return true;
            }
        }
    }

    @Generated
    protected boolean canEqual(final Object other) {
        return other instanceof LostItemRequest;
    }

    @Generated
    public int hashCode() {
        int PRIME = 59;
        int result = 1;
        Object $itemName = this.getItemName();
        result = result * 59 + ($itemName == null ? 43 : $itemName.hashCode());
        Object $description = this.getDescription();
        result = result * 59 + ($description == null ? 43 : $description.hashCode());
        Object $locationLost = this.getLocationLost();
        result = result * 59 + ($locationLost == null ? 43 : $locationLost.hashCode());
        Object $dateLost = this.getDateLost();
        result = result * 59 + ($dateLost == null ? 43 : $dateLost.hashCode());
        Object $imageUrl = this.getImageUrl();
        result = result * 59 + ($imageUrl == null ? 43 : $imageUrl.hashCode());
        return result;
    }

    @Generated
    public String toString() {
        String var10000 = this.getItemName();
        return "LostItemRequest(itemName=" + var10000 + ", description=" + this.getDescription() + ", locationLost=" + this.getLocationLost() + ", dateLost=" + String.valueOf(this.getDateLost()) + ", imageUrl=" + this.getImageUrl() + ")";
    }
}