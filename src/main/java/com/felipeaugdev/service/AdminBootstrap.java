package com.felipeaugdev.service;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.felipeaugdev.model.User;
import com.felipeaugdev.repository.UserRepository;

@Component
public class AdminBootstrap implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);
    private static final int MIN_PASSWORD_LENGTH = 12;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String username;
    private final String password;

    public AdminBootstrap(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.username:}") String username,
            @Value("${app.admin.password:}") String password) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.username = username;
        this.password = password;
    }

    @Override
    public void run(String... args) {
        boolean hasUsername = !username.isBlank();
        boolean hasPassword = !password.isBlank();

        if (!hasUsername && !hasPassword) {
            return;
        }
        if (hasUsername != hasPassword) {
            log.warn("Admin bootstrap skipped: set both ADMIN_USERNAME and ADMIN_PASSWORD");
            return;
        }
        if (password.length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalStateException(
                    "ADMIN_PASSWORD must have at least " + MIN_PASSWORD_LENGTH + " characters");
        }

        Optional<User> existing = userRepository.findByUsername(username);
        if (existing.isPresent()) {
            if (!"ADMIN".equals(existing.get().getRole())) {
                log.warn("Admin bootstrap skipped: user '{}' already exists without the admin role "
                        + "and is never modified automatically", username);
            }
            return;
        }

        userRepository.save(new User(username, passwordEncoder.encode(password), "ADMIN"));
        log.info("Created admin account '{}'", username);
    }
}
