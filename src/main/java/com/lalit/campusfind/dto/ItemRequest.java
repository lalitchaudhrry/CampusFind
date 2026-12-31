package com.lalit.campusfind.dto;

import com.lalit.campusfind.entity.Category;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

/** The report form. secretQuestion is used by found items only. */
public record ItemRequest(
        @NotBlank(message = "Say what it is") @Size(max = 80, message = "Use 80 characters or fewer") String itemName,
        @NotBlank(message = "Describe it in a few words") @Size(max = 1000, message = "Use 1000 characters or fewer") String description,
        @NotNull(message = "Pick a type") Category category,
        @NotBlank(message = "Say where") @Size(max = 80, message = "Use 80 characters or fewer") String location,
        // One day of slack, because the server's clock may be in another time zone
        @NotNull(message = "Pick the date") LocalDate date,
        @Pattern(regexp = "/api/photos/[0-9a-f-]{36}", message = "Upload the photo again") String imageUrl,
        @Size(max = 200, message = "Use 200 characters or fewer") String secretQuestion) {

    @AssertTrue(message = "The date can't be in the future")
    public boolean isDateValid() {
        return date == null || !date.isAfter(LocalDate.now().plusDays(1));
    }
}
