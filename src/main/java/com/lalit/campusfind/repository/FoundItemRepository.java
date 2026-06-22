//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.repository;

import com.lalit.campusfind.entity.FoundItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FoundItemRepository extends JpaRepository<FoundItem, Long> {
    List<FoundItem> findByItemNameContainingIgnoreCase(String keyword);

    List<FoundItem> findByUserEmail(String email);
}