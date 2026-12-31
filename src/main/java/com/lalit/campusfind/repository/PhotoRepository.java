package com.lalit.campusfind.repository;

import com.lalit.campusfind.entity.Photo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PhotoRepository extends JpaRepository<Photo, String> {
}
