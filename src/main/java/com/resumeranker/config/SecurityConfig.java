package com.resumeranker.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;

import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.resumeranker.security.JwtAuthenticationFilter;


@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;


    // =========================================
    // CONSTRUCTOR INJECTION
    // =========================================

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter
    ) {

        this.jwtAuthenticationFilter =
                jwtAuthenticationFilter;

    }


    // =========================================
    // PASSWORD ENCODER
    // =========================================

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();

    }


    // =========================================
    // SECURITY FILTER CHAIN
    // =========================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http

            // =====================================
            // ENABLE CORS
            // =====================================

            .cors(cors -> {})


            // =====================================
            // DISABLE CSRF
            // =====================================

            .csrf(csrf -> csrf.disable())


            // =====================================
            // STATELESS SESSION
            // =====================================

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )


            // =====================================
            // AUTHORIZE REQUESTS
            // =====================================

            .authorizeHttpRequests(auth -> auth

                // Authentication APIs
                .requestMatchers(
                    "/api/auth/**"
                ).permitAll()


                // Allow browser preflight OPTIONS requests
                .requestMatchers(
                    HttpMethod.OPTIONS,
                    "/**"
                ).permitAll()


                // All other APIs require JWT authentication
                .anyRequest()
                .authenticated()

            )


            // =====================================
            // ADD JWT FILTER
            // =====================================

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );


        return http.build();

    }


    // =========================================
    // CORS CONFIGURATION
    // =========================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();


        // React / Vite frontend URLs
        configuration.setAllowedOrigins(

            List.of(
                "http://localhost:5173",
                "http://localhost:5174"
            )

        );


        // Allowed HTTP methods
        configuration.setAllowedMethods(

            List.of(
                "GET",
                "POST",
                "PUT",
                "DELETE",
                "OPTIONS"
            )

        );


        // Allow all request headers
        configuration.setAllowedHeaders(
            List.of("*")
        );


        // JWT Authorization header support
        configuration.setExposedHeaders(
            List.of("Authorization")
        );


        configuration.setAllowCredentials(
            true
        );


        // Apply CORS configuration
        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();


        source.registerCorsConfiguration(
            "/**",
            configuration
        );


        return source;

    }

}