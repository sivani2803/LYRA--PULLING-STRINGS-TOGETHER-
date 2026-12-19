package com.sample.lyra.config;

import com.sample.lyra.entity.User;
import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.repository.UserRepository;

import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(
    name = "app.bootstrap-admin.enabled",
    havingValue = "true"
)
public class AdminInitializer implements ApplicationRunner {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap-admin.email}")
    private String adminEmail;

    @Value("${app.bootstrap-admin.password}")
    private String adminPassword;

    public AdminInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        // Check whether an admin already exists

        if (!userRepository.findByRole(Role.ADMIN).isEmpty()) {

            System.out.println("Admin account already exists.");

            return;
        }

        if (adminEmail == null || adminEmail.isBlank()) {

            throw new IllegalArgumentException(
                "Admin email is required"
            );
        }

        adminEmail = adminEmail.trim();

        if (adminPassword.length() < 12 ||
            adminPassword.getBytes(
                StandardCharsets.UTF_8).length > 72) {

            throw new IllegalArgumentException(
                "Invalid admin password length"
            );
        }

        if (userRepository.existsByEmailIgnoreCase(adminEmail)) {

            throw new IllegalArgumentException(
                "Admin email already exists"
            );
        }

        User admin = new User();

        admin.setName("LYRA Administrator");

        admin.setEmail(adminEmail);

        admin.setPasswordHash(
            passwordEncoder.encode(adminPassword)
        );

        admin.setRole(Role.ADMIN);

        admin.setAccountStatus(AccountStatus.ACTIVE);

        userRepository.save(admin);

        System.out.println(
            "LYRA Administrator created successfully!"
        );
    }
}