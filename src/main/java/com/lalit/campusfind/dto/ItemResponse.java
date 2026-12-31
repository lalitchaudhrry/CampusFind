package com.lalit.campusfind.dto;

import com.lalit.campusfind.entity.*;

import java.time.LocalDate;

/** What everyone may see. The reporter's email and phone are never part of it. */
public record ItemResponse(
        Long id, String type, String itemName, String description, Category category, String location,
        LocalDate date, String imageUrl, ItemStatus status, String secretQuestion, String postedBy, boolean mine) {

    public static ItemResponse from(Item item, String viewerEmail) {
        FoundItem found = item instanceof FoundItem f ? f : null;
        return new ItemResponse(
                item.getId(), found == null ? "LOST" : "FOUND", item.getItemName(), item.getDescription(),
                item.getCategory(), item.getLocation(), item.getDate(), item.getImageUrl(), item.getStatus(),
                found == null ? null : found.getSecretQuestion(),
                item.getUser().getFullName().strip().split("\\s+")[0], item.belongsTo(viewerEmail));
    }
}
