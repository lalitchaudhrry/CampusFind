//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.dto;

import java.time.LocalDate;
import lombok.Generated;

public class FoundItemRequest {
    private String itemName;
    private String description;
    private String locationFound;
    private LocalDate dateFound;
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
    public boolean equals(final Object o) {
        if (o == this) {
            return true;
        } else if (!(o instanceof FoundItemRequest)) {
            return false;
        } else {
            FoundItemRequest other = (FoundItemRequest)o;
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

                Object this$locationFound = this.getLocationFound();
                Object other$locationFound = other.getLocationFound();
                if (this$locationFound == null) {
                    if (other$locationFound != null) {
                        return false;
                    }
                } else if (!this$locationFound.equals(other$locationFound)) {
                    return false;
                }

                Object this$dateFound = this.getDateFound();
                Object other$dateFound = other.getDateFound();
                if (this$dateFound == null) {
                    if (other$dateFound != null) {
                        return false;
                    }
                } else if (!this$dateFound.equals(other$dateFound)) {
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
        return other instanceof FoundItemRequest;
    }

    @Generated
    public int hashCode() {
        int PRIME = 59;
        int result = 1;
        Object $itemName = this.getItemName();
        result = result * 59 + ($itemName == null ? 43 : $itemName.hashCode());
        Object $description = this.getDescription();
        result = result * 59 + ($description == null ? 43 : $description.hashCode());
        Object $locationFound = this.getLocationFound();
        result = result * 59 + ($locationFound == null ? 43 : $locationFound.hashCode());
        Object $dateFound = this.getDateFound();
        result = result * 59 + ($dateFound == null ? 43 : $dateFound.hashCode());
        Object $imageUrl = this.getImageUrl();
        result = result * 59 + ($imageUrl == null ? 43 : $imageUrl.hashCode());
        return result;
    }

    @Generated
    public String toString() {
        String var10000 = this.getItemName();
        return "FoundItemRequest(itemName=" + var10000 + ", description=" + this.getDescription() + ", locationFound=" + this.getLocationFound() + ", dateFound=" + String.valueOf(this.getDateFound()) + ", imageUrl=" + this.getImageUrl() + ")";
    }
}