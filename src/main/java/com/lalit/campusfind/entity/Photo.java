package com.lalit.campusfind.entity;

import jakarta.persistence.*;
import lombok.*;

/** Small photos live in the database, so the site needs no paid file storage. */
@Entity
@Table(name = "photos")
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Photo {

    @Id
    @Column(length = 36)
    private String id;

    private String contentType;

    @Lob
    @Column(length = 1_000_000)
    private byte[] data;
}
