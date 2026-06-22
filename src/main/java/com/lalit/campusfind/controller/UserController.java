//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.controller;

import com.lalit.campusfind.dto.UserResponse;
import com.lalit.campusfind.service.UserService;
import lombok.Generated;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping({"/api/user"})
public class UserController {
    private final UserService userService;

    @GetMapping({"/profile"})
    public ResponseEntity<UserResponse> profile(Authentication authentication) {
        return ResponseEntity.ok(this.userService.getProfile(authentication.getName()));
    }

    @Generated
    public UserController(final UserService userService) {
        this.userService = userService;
    }
}