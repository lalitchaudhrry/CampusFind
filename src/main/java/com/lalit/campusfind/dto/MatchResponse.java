package com.lalit.campusfind.dto;

import java.util.List;

public record MatchResponse(ItemResponse item, int score, List<String> reasons) {
}
