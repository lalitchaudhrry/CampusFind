package com.lalit.campusfind.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ClaimRequest(
        @NotBlank(message = "Answer the question") @Size(max = 500, message = "Use 500 characters or fewer") String answer,
        Long lostItemId) {
}
