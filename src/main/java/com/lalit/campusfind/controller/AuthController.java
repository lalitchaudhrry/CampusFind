//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.controller;

import com.lalit.campusfind.dto.AuthResponse;
import com.lalit.campusfind.dto.LoginRequest;
import com.lalit.campusfind.dto.SignupRequest;
import com.lalit.campusfind.service.AuthService;
import lombok.Generated;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping({"/api/auth"})
@CrossOrigin(
        origins = {"http://localhost:5173"}
)
public class AuthController {
    private final AuthService authService;

    @PostMapping({"/register"})
    public ResponseEntity<String> register(@RequestBody SignupRequest request) {
        return ResponseEntity.ok(this.authService.register(request));
    }

    @PostMapping({"/login"})
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(this.authService.login(request));
    }

    @Generated
    public AuthController(final AuthService authService) {
        this.authService = authService;
    }
}