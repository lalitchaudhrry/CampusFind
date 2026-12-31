package com.lalit.campusfind.controller;

import com.lalit.campusfind.entity.Photo;
import com.lalit.campusfind.service.PhotoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/photos")
@RequiredArgsConstructor
public class PhotoController {

    private final PhotoService photoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> upload(@RequestParam MultipartFile photo) throws IOException {
        return Map.of("imageUrl", photoService.save(photo.getBytes()));
    }

    /** A photo never changes under the same address, so browsers may keep it. */
    @GetMapping("/{id}")
    public ResponseEntity<byte[]> get(@PathVariable String id) {
        Photo photo = photoService.get(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(photo.getContentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic())
                .body(photo.getData());
    }
}
