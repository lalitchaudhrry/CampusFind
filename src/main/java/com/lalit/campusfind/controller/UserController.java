package com.lalit.campusfind.controller;

import com.lalit.campusfind.dto.UserResponse;
import com.lalit.campusfind.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public UserResponse profile(Principal user) {
        return userService.getProfile(user.getName());
    }
}
