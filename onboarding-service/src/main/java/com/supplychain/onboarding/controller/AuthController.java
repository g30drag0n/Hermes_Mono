package com.supplychain.onboarding.controller;

import com.supplychain.onboarding.model.AuthRequest;
import com.supplychain.onboarding.model.AuthResponse;
import com.supplychain.onboarding.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private JwtUtil jwtUtil;

    @Value("${app.admin.username}")
    private String adminUsername;

    @Value("${app.admin.password}")
    private String adminPassword;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        if (adminUsername.equals(request.getUsername())
                && adminPassword.equals(request.getPassword())) {
            String token = jwtUtil.generateToken(request.getUsername(), "ROLE_ADMIN");
            return ResponseEntity.ok(new AuthResponse(token, request.getUsername(), "ROLE_ADMIN"));
        }
        return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
    }
}
