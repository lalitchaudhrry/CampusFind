package com.lalit.campusfind.service;

import com.lalit.campusfind.entity.Photo;
import com.lalit.campusfind.exception.ApiException;
import com.lalit.campusfind.repository.PhotoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PhotoService {

    private static final String URL_START = "/api/photos/";

    private final PhotoRepository photoRepository;

    @Value("${campusfind.max-photos}")
    private long maxPhotos;

    public String save(byte[] data) {
        String contentType = detectType(data);
        // Keeps uploads from filling the server's disk
        if (photoRepository.count() >= maxPhotos) {
            throw new ApiException(HttpStatus.INSUFFICIENT_STORAGE, "Photo storage is full. Post without a photo");
        }
        String id = UUID.randomUUID().toString();
        photoRepository.save(new Photo(id, contentType, data));
        return URL_START + id;
    }

    public Photo get(String id) {
        return photoRepository.findById(id).orElseThrow(() -> ApiException.notFound("Photo not found"));
    }

    public void deleteByUrl(String url) {
        if (url != null) {
            photoRepository.deleteById(url.substring(URL_START.length()));
        }
    }

    /** Looks at the first bytes, because a file name or header can lie. */
    private String detectType(byte[] data) {
        if (data.length > 12) {
            if ((data[0] & 0xFF) == 0xFF && (data[1] & 0xFF) == 0xD8) return "image/jpeg";
            if ((data[0] & 0xFF) == 0x89 && text(data, 1).startsWith("PNG")) return "image/png";
            if (text(data, 0).startsWith("RIFF") && text(data, 8).equals("WEBP")) return "image/webp";
        }
        throw ApiException.badRequest("Use a JPG, PNG or WebP photo");
    }

    private String text(byte[] data, int from) {
        return new String(data, from, 4, StandardCharsets.ISO_8859_1);
    }
}
