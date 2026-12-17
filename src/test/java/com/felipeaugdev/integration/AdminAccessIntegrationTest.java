package com.felipeaugdev.integration;

import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

class AdminAccessIntegrationTest extends AbstractIntegrationTest {

    @Test
    void guestsCannotTriggerRecurringGeneration() throws Exception {
        mockMvc.perform(post("/api/recurring/generate"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Login required"));
    }

    @Test
    void regularUsersCannotTriggerRecurringGeneration() throws Exception {
        String user = registerAndLogin("regular");

        mockMvc.perform(post("/api/recurring/generate").header("Authorization", "Bearer " + user))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").value("You do not have permission to do this"));
    }

    @Test
    void adminsCanTriggerRecurringGeneration() throws Exception {
        String admin = registerAdminAndLogin("boss");

        mockMvc.perform(post("/api/recurring/generate").header("Authorization", "Bearer " + admin))
                .andExpect(status().isOk())
                .andExpect(content().string(startsWith("Generated ")));
    }
}
