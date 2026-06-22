//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.UserResponse;
import com.lalit.campusfind.entity.User;
import com.lalit.campusfind.repository.UserRepository;
import lombok.Generated;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    private final UserRepository userRepository;

    public UserResponse getProfile(String email) {
        User user = (User)this.userRepository.findByEmail(email).orElseThrow();
        return UserResponse.builder().id(user.getId()).fullName(user.getFullName()).email(user.getEmail()).phone(user.getPhone()).build();
    }

    @Generated
    public UserService(final UserRepository userRepository) {
        this.userRepository = userRepository;
    }
}