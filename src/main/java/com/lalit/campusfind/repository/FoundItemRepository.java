package com.lalit.campusfind.repository;

import com.lalit.campusfind.entity.Category;
import com.lalit.campusfind.entity.FoundItem;
import com.lalit.campusfind.entity.ItemStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface FoundItemRepository extends JpaRepository<FoundItem, Long> {

    @EntityGraph(attributePaths = "user")
    @Query("""
            select i from FoundItem i
            where i.status = com.lalit.campusfind.entity.ItemStatus.OPEN
              and (:category is null or i.category = :category)
              and (:keyword = ''
                   or lower(i.itemName) like concat('%', :keyword, '%')
                   or lower(i.description) like concat('%', :keyword, '%')
                   or lower(i.locationFound) like concat('%', :keyword, '%'))
            order by i.dateFound desc, i.id desc
            """)
    Page<FoundItem> search(String keyword, Category category, Pageable page);

    @EntityGraph(attributePaths = "user")
    List<FoundItem> findByUserEmailOrderByIdDesc(String email);

    @EntityGraph(attributePaths = "user")
    List<FoundItem> findTop200ByStatusAndDateFoundBetweenOrderByIdDesc(ItemStatus status, LocalDate from, LocalDate to);

    long countByStatus(ItemStatus status);

    long countByUserEmailAndStatus(String email, ItemStatus status);
}
