package com.lalit.campusfind.service;

import com.lalit.campusfind.entity.Category;
import com.lalit.campusfind.entity.FoundItem;
import com.lalit.campusfind.entity.LostItem;
import org.springframework.stereotype.Component;

import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Scores how likely a found item is to be a lost item, adding up to 100 and shown as at most 95:
 * type 30, shared words 40, place 15, date 15.
 */
@Component
public class MatchScorer {

    /** Below this, a match is more likely to be noise. */
    public static final int MINIMUM = 45;
    public static final int MAX_DAYS_APART = 30;

    /** The site never claims to be certain. That is what the finder's question is for. */
    private static final int HIGHEST = 95;
    private static final int POINTS_PER_WORD = 10;
    private static final int MAX_WORD_POINTS = 40;
    private static final Set<String> IGNORED = Set.of(
            "the", "and", "with", "for", "was", "has", "have", "its", "near", "from", "inside", "lost", "found",
            "left", "one", "some", "that", "this", "there", "are", "not", "but", "very", "small", "big", "side");

    public record Score(int points, List<String> reasons) {
    }

    public Score score(LostItem lost, FoundItem found) {
        long daysAfter = ChronoUnit.DAYS.between(lost.getDateLost(), found.getDateFound());
        // One day of slack: people are often unsure which day they lost it
        if (daysAfter < -1 || daysAfter > MAX_DAYS_APART) {
            return new Score(0, List.of());
        }

        int points = 0;
        List<String> reasons = new ArrayList<>();

        if (lost.getCategory() == found.getCategory()) {
            points += lost.getCategory() == Category.OTHER ? 10 : 30;
            reasons.add("Same type of item");
        }

        Set<String> shared = words(lost.getItemName() + " " + lost.getDescription());
        shared.retainAll(words(found.getItemName() + " " + found.getDescription()));
        if (!shared.isEmpty()) {
            points += Math.min(MAX_WORD_POINTS, shared.size() * POINTS_PER_WORD);
            reasons.add("Both mention " + shared.stream().limit(4).collect(Collectors.joining(", ")));
        }

        if (!Collections.disjoint(words(lost.getLocationLost()), words(found.getLocationFound()))) {
            points += 15;
            reasons.add("Same place");
        }

        points += daysAfter <= 1 ? 15 : daysAfter <= 7 ? 10 : 5;
        reasons.add(daysAfter <= 0 ? "Found the same day" : daysAfter == 1 ? "Found the next day" : "Found " + daysAfter + " days later");

        return new Score(Math.min(points, HIGHEST), reasons);
    }

    private Set<String> words(String text) {
        return Arrays.stream(text.toLowerCase(Locale.ROOT).split("[^\\p{L}\\p{N}]+"))
                .filter(word -> word.length() > 2 && !IGNORED.contains(word))
                // "keys" and "key" are the same word here
                .map(word -> word.length() > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.substring(0, word.length() - 1) : word)
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }
}
