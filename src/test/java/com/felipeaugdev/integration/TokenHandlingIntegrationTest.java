package com.felipeaugdev.integration;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

class TokenHandlingIntegrationTest extends AbstractIntegrationTest {

    @Value("${app.jwt.secret}")
    private String appSecret;

    private String forgeToken(String username, long expiresInMillis, String secret) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(username)
                .issuedAt(new Date(now - 120_000))
                .expiration(new Date(now + expiresInMillis))
                .signWith(Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }

    private ResultActions listExpensesWith(String bearer) throws Exception {
        return mockMvc.perform(get("/api/expenses").header("Authorization", "Bearer " + bearer));
    }

    @Test
    void noTokenMeansGuest() throws Exception {
        mockMvc.perform(get("/api/expenses")).andExpect(status().isOk());
    }

    @Test
    void aGarbageTokenIsRejected() throws Exception {
        listExpensesWith("not-a-real-token")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Invalid or expired token"));
    }

    @Test
    void anExpiredTokenIsRejected() throws Exception {
        listExpensesWith(forgeToken("someone", -60_000, appSecret))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void aTokenSignedWithAnotherSecretIsRejected() throws Exception {
        listExpensesWith(forgeToken("someone", 3_600_000, "a-different-secret-key-that-is-long-enough-123"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void aTokenForAUserThatNoLongerExistsIsRejected() throws Exception {
        listExpensesWith(forgeToken("ghost_" + UUID.randomUUID(), 3_600_000, appSecret))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void aStaleTokenDoesNotBlockLoggingIn() throws Exception {
        String username = "stale_" + UUID.randomUUID().toString().substring(0, 8);
        String body = objectMapper.writeValueAsString(Map.of("username", username, "password", "password123"));

        mockMvc.perform(post("/api/auth/register")
                .header("Authorization", "Bearer garbage")
                .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/auth/login")
                .header("Authorization", "Bearer garbage")
                .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk());
    }
}
