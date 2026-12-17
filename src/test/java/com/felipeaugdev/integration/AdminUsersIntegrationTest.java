package com.felipeaugdev.integration;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class AdminUsersIntegrationTest extends AbstractIntegrationTest {

    /** Registers a user with a known name and returns it. The "aaa_" prefix sorts it to the top of the list. */
    private String registerKnownUser() throws Exception {
        String username = "aaa_" + UUID.randomUUID().toString().substring(0, 8);
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("username", username, "password", "password123"))))
                .andExpect(status().isCreated());
        return username;
    }

    @Test
    void guestsCannotListUsers() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void regularUsersCannotListUsers() throws Exception {
        String user = registerAndLogin("regular");

        mockMvc.perform(get("/api/admin/users").header("Authorization", "Bearer " + user))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminsSeeUsersWithOnlyIdUsernameAndRole() throws Exception {
        String member = registerKnownUser();
        String admin = registerAdminAndLogin("boss");

        mockMvc.perform(get("/api/admin/users?size=100").header("Authorization", "Bearer " + admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.username == '" + member + "')].role", hasItem("USER")))
                .andExpect(jsonPath("$.content[0].id").exists())
                .andExpect(jsonPath("$.content[*].password").isEmpty())
                .andExpect(jsonPath("$.totalElements").exists());
    }

    @Test
    void pageParametersAreClampedInsteadOfFailing() throws Exception {
        String admin = registerAdminAndLogin("boss");

        mockMvc.perform(get("/api/admin/users?page=-5&size=0").header("Authorization", "Bearer " + admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(1));

        mockMvc.perform(get("/api/admin/users?size=1000").header("Authorization", "Bearer " + admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.size").value(100));
    }
}
