package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.*;
import com.lalit.campusfind.entity.*;
import com.lalit.campusfind.exception.ApiException;
import com.lalit.campusfind.repository.ClaimRepository;
import com.lalit.campusfind.repository.FoundItemRepository;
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
public class FoundItemService {

    private static final int PAGE_SIZE = 12;
    private static final int MAX_OPEN_REPORTS = 20;

    private final FoundItemRepository foundItemRepository;
    private final ClaimRepository claimRepository;
    private final UserService userService;
    private final PhotoService photoService;

    @Transactional(readOnly = true)
    public PageResponse<ItemResponse> search(String keyword, Category category, int page, String viewer) {
        return PageResponse.from(foundItemRepository
                .search(keyword.strip().toLowerCase(Locale.ROOT), category, PageRequest.of(Math.max(page, 0), PAGE_SIZE))
                .map(item -> ItemResponse.from(item, viewer)));
    }

    @Transactional(readOnly = true)
    public ItemResponse get(Long id, String viewer) {
        return ItemResponse.from(getItem(id), viewer);
    }

    @Transactional(readOnly = true)
    public List<ItemResponse> getMine(String email) {
        return foundItemRepository.findByUserEmailOrderByIdDesc(email).stream()
                .map(item -> ItemResponse.from(item, email))
                .toList();
    }

    public ItemResponse create(ItemRequest request, String email) {
        if (foundItemRepository.countByUserEmailAndStatus(email, ItemStatus.OPEN) >= MAX_OPEN_REPORTS) {
            throw ApiException.conflict("You have " + MAX_OPEN_REPORTS + " open reports. Close one first");
        }
        FoundItem item = new FoundItem();
        item.setUser(userService.getUser(email));
        item.setStatus(ItemStatus.OPEN);
        fill(item, request);
        return ItemResponse.from(foundItemRepository.save(item), email);
    }

    public ItemResponse update(Long id, ItemRequest request, String email) {
        FoundItem item = getOwnItem(id, email);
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
        FoundItem item = getOwnItem(id, email);
        claimRepository.deleteByFoundItemId(id);
        photoService.deleteByUrl(item.getImageUrl());
        foundItemRepository.delete(item);
    }

    private String readQuestion(ItemRequest request) {
        if (request.secretQuestion() == null || request.secretQuestion().isBlank()) {
            throw ApiException.badRequest("Add a question that only the owner can answer");
        }
        return request.secretQuestion().strip();
    }

    FoundItem getItem(Long id) {
        return foundItemRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("This report was removed"));
    }

    FoundItem getOwnItem(Long id, String email) {
        FoundItem item = getItem(id);
        if (!item.belongsTo(email)) {
            throw ApiException.forbidden("Only the person who posted this can change it");
        }
        return item;
    }

    private void fill(FoundItem item, ItemRequest request) {
        item.setItemName(request.itemName().strip());
        item.setDescription(request.description().strip());
        item.setCategory(request.category());
        item.setLocationFound(request.location().strip());
        item.setDateFound(request.date());
        item.setImageUrl(request.imageUrl());
        item.setSecretQuestion(readQuestion(request));
    }
}
