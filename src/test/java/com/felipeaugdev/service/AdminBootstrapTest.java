package com.felipeaugdev.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.felipeaugdev.model.User;
import com.felipeaugdev.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class AdminBootstrapTest {

    private static final String STRONG_PASSWORD = "a-long-enough-password";

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private AdminBootstrap bootstrap(String username, String password) {
        return new AdminBootstrap(userRepository, passwordEncoder, username, password);
    }

    @Test
    void doesNothingWhenNoAdminIsConfigured() {
        bootstrap("", "").run();

        verifyNoInteractions(userRepository, passwordEncoder);
    }

    @Test
    void skipsWhenOnlyOneValueIsConfigured() {
        bootstrap("boss", "").run();
        bootstrap("", STRONG_PASSWORD).run();

        verifyNoInteractions(userRepository, passwordEncoder);
    }

    @Test
    void refusesAPasswordThatIsTooShort() {
        assertThrows(IllegalStateException.class, () -> bootstrap("boss", "short").run());

        verifyNoInteractions(userRepository);
    }

    @Test
    void createsTheAdminWithAnEncodedPassword() {
        when(userRepository.findByUsername("boss")).thenReturn(Optional.empty());
        when(passwordEncoder.encode(STRONG_PASSWORD)).thenReturn("hashed");

        bootstrap("boss", STRONG_PASSWORD).run();

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertEquals("boss", saved.getValue().getUsername());
        assertEquals("hashed", saved.getValue().getPassword());
        assertEquals("ADMIN", saved.getValue().getRole());
    }

    @Test
    void neverModifiesAnExistingUser() {
        User existing = new User("boss", "old-hash", "USER");
        when(userRepository.findByUsername("boss")).thenReturn(Optional.of(existing));

        bootstrap("boss", STRONG_PASSWORD).run();

        verify(userRepository, never()).save(any());
        assertEquals("USER", existing.getRole());
        assertEquals("old-hash", existing.getPassword());
    }
}
