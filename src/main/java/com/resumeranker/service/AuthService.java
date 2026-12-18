package com.resumeranker.service;

import com.resumeranker.entity.Role;
import com.resumeranker.entity.User;
import com.resumeranker.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.resumeranker.entity.Candidate;
import com.resumeranker.repository.CandidateRepository;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;
    
    private final CandidateRepository candidateRepository;


    public AuthService(
            UserRepository userRepository,
            CandidateRepository candidateRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.candidateRepository = candidateRepository;
        this.passwordEncoder = passwordEncoder;
    }


    @Transactional
    public User register(
            String name,
            String email,
            String password,
            Role role
    ) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);

        User savedUser = userRepository.save(user);

        // Create Candidate record only for candidate accounts
        if (role == Role.CANDIDATE) {

            Candidate candidate = candidateRepository
                    .findByEmail(email)
                    .orElseGet(() -> new Candidate(
                            name,
                            email,
                            null,
                            null
                    ));

            candidateRepository.save(candidate);
        }

        return savedUser;
    }
    public User getProfile(String email) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );
    }

    public User login(
            String email,
            String password
    ) {

        User user = userRepository
                .findByEmail(email)

                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid email or password"
                        )
                );


        // Check entered password against encrypted password
        if (!passwordEncoder.matches(
                password,
                user.getPassword()
        )) {

            throw new RuntimeException(
                    "Invalid email or password"
            );

        }

        return user;

    }

}