//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.FoundItemRequest;
import com.lalit.campusfind.entity.FoundItem;
import com.lalit.campusfind.entity.User;
import com.lalit.campusfind.repository.FoundItemRepository;
import com.lalit.campusfind.repository.UserRepository;
import java.util.List;
import lombok.Generated;
import org.springframework.stereotype.Service;

@Service
public class FoundItemService {
    private final FoundItemRepository foundItemRepository;
    private final UserRepository userRepository;

    public FoundItem createFoundItem(FoundItemRequest request, String email) {
        User user = (User)this.userRepository.findByEmail(email).orElseThrow();
        FoundItem item = FoundItem.builder().itemName(request.getItemName()).description(request.getDescription()).locationFound(request.getLocationFound()).dateFound(request.getDateFound()).imageUrl(request.getImageUrl()).status("FOUND").user(user).build();
        return (FoundItem)this.foundItemRepository.save(item);
    }

    public List<FoundItem> getAllFoundItems() {
        return this.foundItemRepository.findAll();
    }

    public List<FoundItem> searchFoundItems(String keyword) {
        return this.foundItemRepository.findByItemNameContainingIgnoreCase(keyword);
    }

    public FoundItem getFoundItemById(Long id) {
        return (FoundItem)this.foundItemRepository.findById(id).orElseThrow(() -> new RuntimeException("Item not found"));
    }

    public List<FoundItem> getMyFoundItems(String email) {
        return this.foundItemRepository.findByUserEmail(email);
    }

    public void deleteFoundItem(Long id) {
        this.foundItemRepository.deleteById(id);
    }

    @Generated
    public FoundItemService(final FoundItemRepository foundItemRepository, final UserRepository userRepository) {
        this.foundItemRepository = foundItemRepository;
        this.userRepository = userRepository;
    }
}