package com.lalit.campusfind.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;

@Entity
@Table(name = "found_items")
@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
public class FoundItem extends Item {

    private String locationFound;
    private LocalDate dateFound;

    /** Asked to anyone who claims the item, so that only the owner can answer. */
    private String secretQuestion;

    @Override
    public String getLocation() {
        return locationFound;
    }

    @Override
    public LocalDate getDate() {
        return dateFound;
    }
}
