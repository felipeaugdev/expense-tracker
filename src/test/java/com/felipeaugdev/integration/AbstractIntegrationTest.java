package com.felipeaugdev.integration;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import com.felipeaugdev.dto.AuthRequest;

@SpringBootTest(properties = "app.jwt.secret=test-only-jwt-secret-for-integration-tests-0123456789")
@AutoConfigureMockMvc
@Import(TestcontainersConfig.class)
public abstract class AbstractIntegrationTest {

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    @Autowired
    protected JdbcTemplate jdbcTemplate;

    /** A user created for a test: who they are and how to act as them. */
    protected record TestUser(String username, long id, String token) {
    }

    /** Registers a new user through the real API (promoting them in the database if needed) and logs them in. */
    protected TestUser createUser(String usernamePrefix, String role) throws Exception {
        String username = usernamePrefix + "_" + UUID.randomUUID().toString().substring(0, 8);
        String body = objectMapper.writeValueAsString(new AuthRequest(username, "password123"));

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isCreated());

        if (!"USER".equals(role)) {
            jdbcTemplate.update("UPDATE users SET role = ? WHERE username = ?", role, username);
        }

        String response = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String token = objectMapper.readTree(response).get("token").asString();

        Long id = jdbcTemplate.queryForObject("SELECT id FROM users WHERE username = ?", Long.class, username);
        return new TestUser(username, id, token);
    }

    /** Registers a new regular user through the real API and returns their JWT. */
    protected String registerAndLogin(String usernamePrefix) throws Exception {
        return createUser(usernamePrefix, "USER").token();
    }

    /** Registers a new user, promotes them to ADMIN in the database, and returns their JWT. */
    protected String registerAdminAndLogin(String usernamePrefix) throws Exception {
        return createUser(usernamePrefix, "ADMIN").token();
    }

    /** Creates a custom category. Pass a null token to act as a guest. */
    protected ResultActions createCategory(String token, String name) throws Exception {
        var request = post("/api/categories")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("name", name)));
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        return mockMvc.perform(request);
    }

    /** Creates an expense (must succeed) and returns the response JSON. Null token = guest. */
    protected JsonNode createExpense(String token, String description, String category, double amount)
            throws Exception {
        var request = post("/api/expenses")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "amount", amount,
                        "description", description,
                        "category", category)));
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }

        String response = mockMvc.perform(request)
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response);
    }

    /** Calls GET /api/expenses with a raw query string such as "size=2&page=1". */
    protected ResultActions getExpenses(String token, String query) throws Exception {
        var request = get("/api/expenses?" + query);
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        return mockMvc.perform(request);
    }

    /** Changes an existing expense's date by updating it through the API. */
    protected void moveExpenseToDate(String token, JsonNode expense, LocalDate date) throws Exception {
        Map<String, Object> update = Map.of(
                "amount", expense.get("amount").decimalValue(),
                "date", date.toString(),
                "description", expense.get("description").asString(),
                "category", expense.get("category").asString());

        mockMvc.perform(put("/api/expenses/" + expense.get("id").asInt())
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isOk());
    }
}
