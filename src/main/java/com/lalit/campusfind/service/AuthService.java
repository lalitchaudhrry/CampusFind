package com.lalit.campusfind.service;

import com.lalit.campusfind.dto.*;
import com.lalit.campusfind.entity.User;
import com.lalit.campusfind.exception.ApiException;
import com.lalit.campusfind.repository.UserRepository;
import com.lalit.campusfind.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthResponse register(SignupRequest request) {
        String email = normalise(request.email());
        if (userRepository.existsByEmail(email)) {
            throw ApiException.conflict("This email already has an account. Log in instead");
        }
        User user = userRepository.save(User.builder()
                .fullName(request.fullName().strip())
                .email(email)
                .password(passwordEncoder.encode(request.password()))
                .phone(request.phone().strip())
                .build());
        return signIn(user);
    }

    public AuthResponse login(LoginRequest request) {
        // One message for both cases, so nobody can find out which emails have accounts
        return userRepository.findByEmail(normalise(request.email()))
                .filter(user -> passwordEncoder.matches(request.password(), user.getPassword()))
                .map(this::signIn)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "The email or password is wrong"));
    }

    private AuthResponse signIn(User user) {
        return new AuthResponse(jwtUtil.generateToken(user.getEmail()), UserResponse.from(user));
    }

    private String normalise(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
