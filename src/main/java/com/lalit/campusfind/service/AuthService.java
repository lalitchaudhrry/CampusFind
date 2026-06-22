//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.AuthResponse;
import com.lalit.campusfind.dto.LoginRequest;
import com.lalit.campusfind.dto.SignupRequest;
import com.lalit.campusfind.entity.User;
import com.lalit.campusfind.repository.UserRepository;
import com.lalit.campusfind.security.JwtUtil;
import lombok.Generated;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public String register(SignupRequest request) {
        if (this.userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        } else {
            User user = User.builder().fullName(request.getFullName()).email(request.getEmail()).password(this.passwordEncoder.encode(request.getPassword())).phone(request.getPhone()).build();
            this.userRepository.save(user);
            return "User registered successfully";
        }
    }

    public AuthResponse login(LoginRequest request) {
        User user = (User)this.userRepository.findByEmail(request.getEmail()).orElseThrow(() -> new RuntimeException("User not found"));
        if (!this.passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        } else {
            String token = this.jwtUtil.generateToken(user.getEmail());
            return new AuthResponse(token, "Login successful");
        }
    }

    @Generated
    public AuthService(final UserRepository userRepository, final PasswordEncoder passwordEncoder, final JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }
}