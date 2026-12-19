package com.sample.lyra.Controller;

import java.util.Map;

import com.sample.lyra.dto.LoginRequest;
import com.sample.lyra.dto.LoginResponse;
import com.sample.lyra.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok()
                .header("Cache-Control", "no-store")
                .body(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(
            Authentication authentication) {

        return ResponseEntity.ok(Map.of(
            "email", authentication.getName(),
            "roles", authentication.getAuthorities()
                    .stream()
                    .map(authority -> authority.getAuthority())
                    .toList()
        ));
    }
}