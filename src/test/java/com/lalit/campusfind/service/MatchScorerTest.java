package com.lalit.campusfind.service;

import com.lalit.campusfind.entity.*;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class MatchScorerTest {

    private static final LocalDate DAY = LocalDate.of(2027, 1, 10);

    private final MatchScorer scorer = new MatchScorer();
    private final LostItem lost = LostItem.builder().itemName("Blue headphones").description("Sticker on the left cup")
            .category(Category.HEADPHONES).locationLost("Library").dateLost(DAY).build();

    @Test
    void theSameThingScoresHigh() {
        var score = scorer.score(lost, found("Headphones, blue", Category.HEADPHONES, "Library, second floor", DAY.plusDays(1)));
        assertThat(score.points()).isEqualTo(30 + 20 + 15 + 15);
        assertThat(score.reasons()).containsExactly(
                "Same type of item", "Both mention blue, headphone", "Same place", "Found the next day");
    }

    @Test
    void anotherThingInTheSamePlaceStaysBelowTheMinimum() {
        assertThat(scorer.score(lost, found("Steel bottle", Category.BOTTLE, "Library", DAY)).points())
                .isLessThan(MatchScorer.MINIMUM);
    }

    @Test
    void nothingCanBeFoundBeforeItWasLost() {
        assertThat(scorer.score(lost, found("Blue headphones", Category.HEADPHONES, "Library", DAY.minusDays(2))).points()).isZero();
    }

    private FoundItem found(String name, Category category, String place, LocalDate date) {
        return FoundItem.builder().itemName(name).description("On a table").category(category)
                .locationFound(place).dateFound(date).build();
    }
}
