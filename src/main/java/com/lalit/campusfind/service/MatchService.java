package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.ItemResponse;
import com.lalit.campusfind.dto.MatchResponse;
import com.lalit.campusfind.entity.*;
import com.lalit.campusfind.repository.FoundItemRepository;
import com.lalit.campusfind.repository.LostItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.function.Function;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchService {

    private static final int MAX_MATCHES = 5;

    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final LostItemService lostItemService;
    private final FoundItemService foundItemService;
    private final MatchScorer scorer;

    public List<MatchResponse> forLostItem(Long id, String viewer) {
        LostItem lost = lostItemService.getItem(id);
        List<FoundItem> candidates = foundItemRepository.findTop200ByStatusAndDateFoundBetweenOrderByIdDesc(
                ItemStatus.OPEN, lost.getDateLost().minusDays(1), lost.getDateLost().plusDays(MatchScorer.MAX_DAYS_APART));
        return best(candidates, found -> scorer.score(lost, found), viewer);
    }

    public List<MatchResponse> forFoundItem(Long id, String viewer) {
        FoundItem found = foundItemService.getItem(id);
        List<LostItem> candidates = lostItemRepository.findTop200ByStatusAndDateLostBetweenOrderByIdDesc(
                ItemStatus.OPEN, found.getDateFound().minusDays(MatchScorer.MAX_DAYS_APART), found.getDateFound().plusDays(1));
        return best(candidates, lost -> scorer.score(lost, found), viewer);
    }

    private <T extends Item> List<MatchResponse> best(
            List<T> candidates, Function<T, MatchScorer.Score> score, String viewer) {
        return candidates.stream()
                .map(item -> {
                    MatchScorer.Score result = score.apply(item);
                    return new MatchResponse(ItemResponse.from(item, viewer), result.points(), result.reasons());
                })
                .filter(match -> match.score() >= MatchScorer.MINIMUM)
                .sorted(Comparator.comparingInt(MatchResponse::score).reversed())
                .limit(MAX_MATCHES)
                .toList();
    }
}
