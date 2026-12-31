package com.lalit.campusfind.repository;

import com.lalit.campusfind.entity.Category;
import com.lalit.campusfind.entity.LostItem;
import com.lalit.campusfind.entity.ItemStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface LostItemRepository extends JpaRepository<LostItem, Long> {

    @EntityGraph(attributePaths = "user")
    @Query("""
            select i from LostItem i
            where i.status = com.lalit.campusfind.entity.ItemStatus.OPEN
              and (:category is null or i.category = :category)
              and (:keyword = ''
                   or lower(i.itemName) like concat('%', :keyword, '%')
                   or lower(i.description) like concat('%', :keyword, '%')
                   or lower(i.locationLost) like concat('%', :keyword, '%'))
            order by i.dateLost desc, i.id desc
            """)
    Page<LostItem> search(String keyword, Category category, Pageable page);

    @EntityGraph(attributePaths = "user")
    List<LostItem> findByUserEmailOrderByIdDesc(String email);

    @EntityGraph(attributePaths = "user")
    List<LostItem> findTop200ByStatusAndDateLostBetweenOrderByIdDesc(ItemStatus status, LocalDate from, LocalDate to);

    long countByStatus(ItemStatus status);

    long countByUserEmailAndStatus(String email, ItemStatus status);
}
