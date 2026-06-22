//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.LostItemRequest;
import com.lalit.campusfind.entity.LostItem;
import com.lalit.campusfind.entity.User;
import com.lalit.campusfind.repository.LostItemRepository;
import com.lalit.campusfind.repository.UserRepository;
import java.util.List;
import lombok.Generated;
import org.springframework.stereotype.Service;

@Service
public class LostItemService {
    private final LostItemRepository lostItemRepository;
    private final UserRepository userRepository;

    public LostItem createLostItem(LostItemRequest request, String email) {
        User user = (User)this.userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        LostItem item = LostItem.builder().itemName(request.getItemName()).description(request.getDescription()).locationLost(request.getLocationLost()).dateLost(request.getDateLost()).imageUrl(request.getImageUrl()).status("LOST").user(user).build();
        return (LostItem)this.lostItemRepository.save(item);
    }

    public List<LostItem> getAllLostItems() {
        return this.lostItemRepository.findAll();
    }

    public LostItem getLostItemById(Long id) {
        return (LostItem)this.lostItemRepository.findById(id).orElseThrow(() -> new RuntimeException("Item not found"));
    }

    public List<LostItem> getMyLostItems(String email) {
        return this.lostItemRepository.findByUserEmail(email);
    }

    public List<LostItem> searchLostItems(String keyword) {
        return this.lostItemRepository.findByItemNameContainingIgnoreCase(keyword);
    }

    public void deleteLostItem(Long id) {
        this.lostItemRepository.deleteById(id);
    }

    @Generated
    public LostItemService(final LostItemRepository lostItemRepository, final UserRepository userRepository) {
        this.lostItemRepository = lostItemRepository;
        this.userRepository = userRepository;
    }
}