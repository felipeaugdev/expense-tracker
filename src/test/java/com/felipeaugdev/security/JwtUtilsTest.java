package com.felipeaugdev.security;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import io.jsonwebtoken.JwtException;

class JwtUtilsTest {

    private static final String SECRET = "a-long-enough-test-secret-0123456789abcdef";
    private static final String OTHER_SECRET = "another-long-enough-secret-9876543210fedcba";
    private static final long ONE_HOUR = 3_600_000;

    private final Authentication alice = new UsernamePasswordAuthenticationToken("alice", null, List.of());

    @Test
    void refusesAMissingSecret() {
        assertThrows(IllegalStateException.class, () -> new JwtUtils("", ONE_HOUR));
        assertThrows(IllegalStateException.class, () -> new JwtUtils("   ", ONE_HOUR));
        assertThrows(IllegalStateException.class, () -> new JwtUtils(null, ONE_HOUR));
    }

    @Test
    void refusesASecretShorterThan32BytesWithoutRevealingIt() {
        IllegalStateException error = assertThrows(IllegalStateException.class,
                () -> new JwtUtils("abc123secret", ONE_HOUR));

        assertTrue(error.getMessage().contains("too short"));
        assertFalse(error.getMessage().contains("abc123secret"));
    }

    @Test
    void acceptsASecretOfExactly32Bytes() {
        assertDoesNotThrow(() -> new JwtUtils("x".repeat(32), ONE_HOUR));
    }

    @Test
    void aTokenRoundTripsTheUsername() {
        JwtUtils jwt = new JwtUtils(SECRET, ONE_HOUR);

        assertEquals("alice", jwt.getUsernameFromToken(jwt.generateToken(alice)));
    }

    @Test
    void aTokenSignedWithAnotherSecretIsRejected() {
        String token = new JwtUtils(SECRET, ONE_HOUR).generateToken(alice);

        assertThrows(JwtException.class,
                () -> new JwtUtils(OTHER_SECRET, ONE_HOUR).getUsernameFromToken(token));
    }

    @Test
    void anExpiredTokenIsRejected() {
        JwtUtils jwt = new JwtUtils(SECRET, -1_000);
        String token = jwt.generateToken(alice);

        assertThrows(JwtException.class, () -> jwt.getUsernameFromToken(token));
    }
}
