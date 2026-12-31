package com.lalit.campusfind.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;

@Entity
@Table(name = "lost_items")
@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
public class LostItem extends Item {

    private String locationLost;
    private LocalDate dateLost;

    @Override
    public String getLocation() {
        return locationLost;
    }

    @Override
    public LocalDate getDate() {
        return dateLost;
    }
}
