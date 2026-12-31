package com.lalit.campusfind.controller;

import com.lalit.campusfind.dto.*;
import com.lalit.campusfind.entity.Category;
import com.lalit.campusfind.service.LostItemService;
import com.lalit.campusfind.service.MatchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/lost")
@RequiredArgsConstructor
public class LostItemController {

    private final LostItemService lostItemService;
    private final MatchService matchService;

    @GetMapping
    public PageResponse<ItemResponse> search(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(required = false) Category category,
            @RequestParam(defaultValue = "0") int page,
            Principal user) {
        return lostItemService.search(keyword, category, page, nameOf(user));
    }

    @GetMapping("/my-items")
    public List<ItemResponse> myItems(Principal user) {
        return lostItemService.getMine(user.getName());
    }

    @GetMapping("/{id}")
    public ItemResponse getById(@PathVariable Long id, Principal user) {
        return lostItemService.get(id, nameOf(user));
    }

    @GetMapping("/{id}/matches")
    public List<MatchResponse> matches(@PathVariable Long id, Principal user) {
        return matchService.forLostItem(id, nameOf(user));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ItemResponse create(@Valid @RequestBody ItemRequest request, Principal user) {
        return lostItemService.create(request, user.getName());
    }

    @PutMapping("/{id}")
    public ItemResponse update(@PathVariable Long id, @Valid @RequestBody ItemRequest request, Principal user) {
        return lostItemService.update(id, request, user.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Principal user) {
        lostItemService.delete(id, user.getName());
    }

    @PostMapping("/{id}/returned")
    public ItemResponse markReturned(@PathVariable Long id, Principal user) {
        return lostItemService.markReturned(id, user.getName());
    }

    /** Visitors who are not logged in have no Principal. */
    private String nameOf(Principal user) {
        return user == null ? null : user.getName();
    }
}
