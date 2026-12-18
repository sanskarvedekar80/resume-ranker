package com.resumeranker.controller;

import com.resumeranker.dto.AuthResponse;
import com.resumeranker.entity.Role;
import com.resumeranker.entity.User;
import com.resumeranker.security.JwtService;
import com.resumeranker.service.AuthService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(
            AuthService authService,
            JwtService jwtService
    ) {
        this.authService = authService;
        this.jwtService = jwtService;
    }


    @PostMapping("/register")
    public ResponseEntity<?> register(

            @RequestParam String name,

            @RequestParam String email,

            @RequestParam String password,

            @RequestParam Role role
    ) {

        try {

            User user = authService.register(
                    name,
                    email,
                    password,
                    role
            );

            return ResponseEntity.ok(user);

        } catch (Exception e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }


    @PostMapping("/login")
    public ResponseEntity<?> login(

            @RequestParam String email,

            @RequestParam String password
    ) {

        try {

            User user = authService.login(
                    email,
                    password
            );

            String token =
                    jwtService.generateToken(user);

            AuthResponse response =
                    new AuthResponse(

                            token,

                            user.getName(),

                            user.getEmail(),

                            user.getRole().name()
                    );

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(
            @RequestParam String email
    ) {
        try {
            User user = authService.getProfile(email);

            return ResponseEntity.ok(user);

        } catch (Exception e) {
            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

}