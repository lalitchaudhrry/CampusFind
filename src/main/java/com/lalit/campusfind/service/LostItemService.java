package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.*;
import com.lalit.campusfind.entity.*;
import com.lalit.campusfind.exception.ApiException;
import com.lalit.campusfind.repository.ClaimRepository;
import com.lalit.campusfind.repository.LostItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional
public class LostItemService {

    private static final int PAGE_SIZE = 12;
    private static final int MAX_OPEN_REPORTS = 20;

    private final LostItemRepository lostItemRepository;
    private final ClaimRepository claimRepository;
    private final UserService userService;
    private final PhotoService photoService;

    @Transactional(readOnly = true)
    public PageResponse<ItemResponse> search(String keyword, Category category, int page, String viewer) {
        return PageResponse.from(lostItemRepository
                .search(keyword.strip().toLowerCase(Locale.ROOT), category, PageRequest.of(Math.max(page, 0), PAGE_SIZE))
                .map(item -> ItemResponse.from(item, viewer)));
    }

    @Transactional(readOnly = true)
    public ItemResponse get(Long id, String viewer) {
        return ItemResponse.from(getItem(id), viewer);
    }

    @Transactional(readOnly = true)
    public List<ItemResponse> getMine(String email) {
        return lostItemRepository.findByUserEmailOrderByIdDesc(email).stream()
                .map(item -> ItemResponse.from(item, email))
                .toList();
    }

    public ItemResponse create(ItemRequest request, String email) {
        if (lostItemRepository.countByUserEmailAndStatus(email, ItemStatus.OPEN) >= MAX_OPEN_REPORTS) {
            throw ApiException.conflict("You have " + MAX_OPEN_REPORTS + " open reports. Close one first");
        }
        LostItem item = new LostItem();
        item.setUser(userService.getUser(email));
        item.setStatus(ItemStatus.OPEN);
        fill(item, request);
        return ItemResponse.from(lostItemRepository.save(item), email);
    }

    public ItemResponse update(Long id, ItemRequest request, String email) {
        LostItem item = getOwnItem(id, email);
        if (!item.isOpen()) {
            throw ApiException.conflict("This report is closed, so it can't be changed");
        }
        if (!Objects.equals(item.getImageUrl(), request.imageUrl())) {
            photoService.deleteByUrl(item.getImageUrl());
        }
        fill(item, request);
        return ItemResponse.from(item, email);
    }

    public void delete(Long id, String email) {
        LostItem item = getOwnItem(id, email);
        claimRepository.findByLostItemId(id).forEach(claim -> claim.setLostItem(null));
        photoService.deleteByUrl(item.getImageUrl());
        lostItemRepository.delete(item);
    }

    /** For when the owner finds it without help from the site. */
    public ItemResponse markReturned(Long id, String email) {
        LostItem item = getOwnItem(id, email);
        item.setStatus(ItemStatus.RETURNED);
        return ItemResponse.from(item, email);
    }

    LostItem getItem(Long id) {
        return lostItemRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("This report was removed"));
    }

    LostItem getOwnItem(Long id, String email) {
        LostItem item = getItem(id);
        if (!item.belongsTo(email)) {
            throw ApiException.forbidden("Only the person who posted this can change it");
        }
        return item;
    }

    private void fill(LostItem item, ItemRequest request) {
        item.setItemName(request.itemName().strip());
        item.setDescription(request.description().strip());
        item.setCategory(request.category());
        item.setLocationLost(request.location().strip());
        item.setDateLost(request.date());
        item.setImageUrl(request.imageUrl());
    }
}
