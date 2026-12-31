package com.lalit.campusfind.dto;

import java.util.Map;

/** fields maps a form field to what is wrong with it. */
public record ErrorResponse(String message, Map<String, String> fields) {

    public ErrorResponse(String message) {
        this(message, Map.of());
    }
}
