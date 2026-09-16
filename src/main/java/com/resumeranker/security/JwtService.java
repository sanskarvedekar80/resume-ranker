package com.resumeranker.security;

import com.resumeranker.entity.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;

import java.util.Date;

@Service
public class JwtService {

    // Temporary secret key for development
    private static final String SECRET_KEY =
            "resume-ranker-jwt-secret-key-for-development-2026-very-secure";

    // Token valid for 24 hours
    private static final long EXPIRATION_TIME =
            1000 * 60 * 60 * 24;


    private SecretKey getSigningKey() {

        return Keys.hmacShaKeyFor(
                SECRET_KEY.getBytes()
        );

    }


    public String generateToken(User user) {

        return Jwts.builder()

                .subject(user.getEmail())

                .claim(
                        "role",
                        user.getRole().name()
                )

                .claim(
                        "userId",
                        user.getId()
                )

                .issuedAt(new Date())

                .expiration(
                        new Date(
                                System.currentTimeMillis()
                                        + EXPIRATION_TIME
                        )
                )

                .signWith(getSigningKey())

                .compact();

    }


    public String extractEmail(String token) {

        return extractAllClaims(token)
                .getSubject();

    }


    public String extractRole(String token) {

        return extractAllClaims(token)
                .get("role", String.class);

    }


    public boolean isTokenValid(
            String token,
            User user
    ) {

        String email = extractEmail(token);

        return email.equals(user.getEmail())
                && !isTokenExpired(token);

    }


    private boolean isTokenExpired(String token) {

        Date expiration = extractAllClaims(token)
                .getExpiration();

        return expiration.before(new Date());

    }


    private Claims extractAllClaims(String token) {

        return Jwts.parser()

                .verifyWith(getSigningKey())

                .build()

                .parseSignedClaims(token)

                .getPayload();

    }

}