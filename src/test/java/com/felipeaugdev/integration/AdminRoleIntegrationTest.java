package com.felipeaugdev.integration;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

class AdminRoleIntegrationTest extends AbstractIntegrationTest {

    private ResultActions changeRole(String token, long userId, String role) throws Exception {
        var request = put("/api/admin/users/" + userId + "/role")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("role", role)));
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        return mockMvc.perform(request);
    }

    private ResultActions listUsersAs(String token) throws Exception {
        return mockMvc.perform(get("/api/admin/users").header("Authorization", "Bearer " + token));
    }

    @Test
    void guestsCannotChangeRoles() throws Exception {
        TestUser member = createUser("member", "USER");

        changeRole(null, member.id(), "ADMIN").andExpect(status().isUnauthorized());
    }

    @Test
    void regularUsersCannotChangeRoles() throws Exception {
        TestUser member = createUser("member", "USER");

        changeRole(member.token(), member.id(), "ADMIN").andExpect(status().isForbidden());
    }

    @Test
    void adminsCanPromoteAUser() throws Exception {
        TestUser admin = createUser("boss", "ADMIN");
        TestUser member = createUser("member", "USER");
        listUsersAs(member.token()).andExpect(status().isForbidden());

        changeRole(admin.token(), member.id(), "ADMIN")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value(member.username()))
                .andExpect(jsonPath("$.role").value("ADMIN"));

        // Confirm that the member's token works for admin endpoints right away
        listUsersAs(member.token()).andExpect(status().isOk());
    }

    @Test
    void aDemotedAdminLosesAccessImmediately() throws Exception {
        TestUser boss = createUser("boss", "ADMIN");
        TestUser other = createUser("other", "ADMIN");
        listUsersAs(other.token()).andExpect(status().isOk());

        changeRole(boss.token(), other.id(), "USER")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("USER"));

        listUsersAs(other.token()).andExpect(status().isForbidden());
    }

    @Test
    void adminsCannotChangeTheirOwnRole() throws Exception {
        TestUser boss = createUser("boss", "ADMIN");

        changeRole(boss.token(), boss.id(), "USER")
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("You cannot change your own role"));

        listUsersAs(boss.token()).andExpect(status().isOk());
    }

    @Test
    void unknownUsersAreNotFound() throws Exception {
        TestUser boss = createUser("boss", "ADMIN");

        changeRole(boss.token(), 999_999_999L, "USER")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("User not found"));
    }

    @Test
    void onlyUserAndAdminAreValidRoles() throws Exception {
        TestUser boss = createUser("boss", "ADMIN");
        TestUser member = createUser("member", "USER");

        changeRole(boss.token(), member.id(), "SUPERUSER")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.role").value("Role must be USER or ADMIN"));
        changeRole(boss.token(), member.id(), "admin")
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/admin/users/" + member.id() + "/role")
                .header("Authorization", "Bearer " + boss.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.role").exists());
    }
}
