package com.lalit.campusfind.controller;

import com.lalit.campusfind.dto.StatsResponse;
import com.lalit.campusfind.entity.ItemStatus;
import com.lalit.campusfind.repository.FoundItemRepository;
import com.lalit.campusfind.repository.LostItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class StatsController {

    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;

    @GetMapping("/api/stats")
    public StatsResponse stats() {
        return new StatsResponse(
                lostItemRepository.countByStatus(ItemStatus.OPEN),
                foundItemRepository.countByStatus(ItemStatus.OPEN),
                foundItemRepository.countByStatus(ItemStatus.RETURNED));
    }
}
