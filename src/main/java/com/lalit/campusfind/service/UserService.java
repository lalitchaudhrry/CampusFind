package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.UserResponse;
import com.lalit.campusfind.entity.User;
import com.lalit.campusfind.exception.ApiException;
import com.lalit.campusfind.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public User getUser(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> ApiException.notFound("Account not found"));
    }

    public UserResponse getProfile(String email) {
        return UserResponse.from(getUser(email));
    }
}
