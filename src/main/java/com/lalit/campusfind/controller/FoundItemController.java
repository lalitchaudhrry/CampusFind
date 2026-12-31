package com.lalit.campusfind.controller;

import com.lalit.campusfind.dto.*;
import com.lalit.campusfind.entity.Category;
import com.lalit.campusfind.service.FoundItemService;
import com.lalit.campusfind.service.MatchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/found")
@RequiredArgsConstructor
public class FoundItemController {

    private final FoundItemService foundItemService;
    private final MatchService matchService;

    @GetMapping
    public PageResponse<ItemResponse> search(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(required = false) Category category,
            @RequestParam(defaultValue = "0") int page,
            Principal user) {
        return foundItemService.search(keyword, category, page, nameOf(user));
    }

    @GetMapping("/my-items")
    public List<ItemResponse> myItems(Principal user) {
        return foundItemService.getMine(user.getName());
    }

    @GetMapping("/{id}")
    public ItemResponse getById(@PathVariable Long id, Principal user) {
        return foundItemService.get(id, nameOf(user));
    }

    @GetMapping("/{id}/matches")
    public List<MatchResponse> matches(@PathVariable Long id, Principal user) {
        return matchService.forFoundItem(id, nameOf(user));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ItemResponse create(@Valid @RequestBody ItemRequest request, Principal user) {
        return foundItemService.create(request, user.getName());
    }

    @PutMapping("/{id}")
    public ItemResponse update(@PathVariable Long id, @Valid @RequestBody ItemRequest request, Principal user) {
        return foundItemService.update(id, request, user.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Principal user) {
        foundItemService.delete(id, user.getName());
    }

    /** Visitors who are not logged in have no Principal. */
    private String nameOf(Principal user) {
        return user == null ? null : user.getName();
    }
}
