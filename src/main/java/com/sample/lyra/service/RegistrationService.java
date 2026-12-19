package com.sample.lyra.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import com.sample.lyra.dto.RegisterRequest;
import com.sample.lyra.dto.RegisterResponse;
import com.sample.lyra.entity.User;
import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.repository.UserRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RegistrationService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    public RegistrationService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        // Allow only Coordinator and Volunteer registration

        if (request.role() != Role.COORDINATOR &&
            request.role() != Role.VOLUNTEER) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid registration role"
            );
        }

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        // Check duplicate email

        if (userRepository.existsByEmailIgnoreCase(email)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Unable to register with this email"
            );
        }

        // Check BCrypt password byte limit

        if (request.password().getBytes(
                StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Password exceeds maximum byte length"
            );
        }

        // Create new user

        User user = new User();

        user.setName(request.name().trim());

        user.setEmail(email);

        user.setPhone(request.phone());

        user.setPasswordHash(
            passwordEncoder.encode(request.password())
        );

        user.setRole(request.role());

        user.setAccountStatus(AccountStatus.PENDING);

        // Save user to MySQL

        User savedUser;

        try {

            savedUser = userRepository.saveAndFlush(user);

        } catch (DataIntegrityViolationException ex) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Unable to register with provided details"
            );
        }

        // Return registration response

        return new RegisterResponse(

            savedUser.getId(),
            savedUser.getName(),
            savedUser.getEmail(),
            savedUser.getRole(),
            savedUser.getAccountStatus(),

            "Registration successful. Awaiting admin approval."
        );
    }
}