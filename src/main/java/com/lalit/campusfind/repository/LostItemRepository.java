//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.repository;

import com.lalit.campusfind.entity.LostItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LostItemRepository extends JpaRepository<LostItem, Long> {
    List<LostItem> findByItemNameContainingIgnoreCase(String keyword);

    List<LostItem> findByUserEmail(String email);
}