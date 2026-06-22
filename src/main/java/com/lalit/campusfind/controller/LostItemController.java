//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.controller;

import com.lalit.campusfind.dto.LostItemRequest;
import com.lalit.campusfind.entity.LostItem;
import com.lalit.campusfind.service.LostItemService;
import java.util.List;
import lombok.Generated;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping({"/api/lost"})
@CrossOrigin(
        origins = {"http://localhost:5173"}
)
public class LostItemController {
    private final LostItemService lostItemService;

    @PostMapping
    public ResponseEntity<LostItem> createLostItem(@RequestBody LostItemRequest request, Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(this.lostItemService.createLostItem(request, email));
    }

    @GetMapping
    public ResponseEntity<List<LostItem>> getAllLostItems() {
        return ResponseEntity.ok(this.lostItemService.getAllLostItems());
    }

    @GetMapping({"/my-items"})
    public ResponseEntity<List<LostItem>> myItems(Authentication authentication) {
        return ResponseEntity.ok(this.lostItemService.getMyLostItems(authentication.getName()));
    }

    @GetMapping({"/id/{id}"})
    public ResponseEntity<LostItem> getById(@PathVariable Long id) {
        return ResponseEntity.ok(this.lostItemService.getLostItemById(id));
    }

    @GetMapping({"/search"})
    public ResponseEntity<List<LostItem>> searchLostItems(@RequestParam String keyword) {
        return ResponseEntity.ok(this.lostItemService.searchLostItems(keyword));
    }

    @DeleteMapping({"/{id}"})
    public ResponseEntity<String> deleteLostItem(@PathVariable Long id) {
        this.lostItemService.deleteLostItem(id);
        return ResponseEntity.ok("Deleted Successfully");
    }

    @Generated
    public LostItemController(final LostItemService lostItemService) {
        this.lostItemService = lostItemService;
    }
}