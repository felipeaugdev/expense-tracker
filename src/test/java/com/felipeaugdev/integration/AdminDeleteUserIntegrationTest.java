package com.felipeaugdev.integration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

class AdminDeleteUserIntegrationTest extends AbstractIntegrationTest {

    private ResultActions deleteUser(String token, long userId) throws Exception {
        var request = delete("/api/admin/users/" + userId);
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        return mockMvc.perform(request);
    }

    /** Gives a user one of everything: a custom category, expenses, a recurring expense and two budgets. */
    private void fillWithData(TestUser user) throws Exception {
        createCategory(user.token(), "Gym").andExpect(status().isCreated());
        createExpense(user.token(), "Lunch", "FOOD", 12.50);
        createExpense(user.token(), "Gym fee", "GYM", 30.00);

        mockMvc.perform(post("/api/expenses")
                .header("Authorization", "Bearer " + user.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "amount", 50.00, "description", "Internet", "category", "UTILITIES",
                        "recurring", true, "frequencyDays", 30))))
                .andExpect(status().isCreated());

        for (String category : new String[] { "FOOD", "GYM" }) {
            mockMvc.perform(post("/api/budgets")
                    .header("Authorization", "Bearer " + user.token())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(Map.of("category", category, "amount", 100.00))))
                    .andExpect(status().isCreated());
        }
    }

    /** Counts a user's rows in a table. Test-only: the table names are constants, never user input. */
    private long rows(String table, long userId) {
        Long count = jdbcTemplate.queryForObject(
                "SELECT COUNT (*) FROM " + table + " WHERE user_id = ?", Long.class, userId);
        return count == null ? 0 : count;
    }

    private void assertDataCounts(long userId, long expenses, long recurring, long budgets, long categories) {
        assertEquals(expenses, rows("expenses", userId), "expenses");
        assertEquals(recurring, rows("recurring_expenses", userId), "recurring expenses");
        assertEquals(budgets, rows("budgets", userId), "budgets");
        assertEquals(categories, rows("categories", userId), "custom categories");
    }

    @Test
    void guestsCannotDeleteUsers() throws Exception {
        TestUser member = createUser("member", "USER");

        deleteUser(null, member.id()).andExpect(status().isUnauthorized());
    }

    @Test
    void regularUsersCannotDeleteUsers() throws Exception {
        TestUser member = createUser("member", "USER");
        TestUser other = createUser("other", "USER");

        deleteUser(member.token(), other.id()).andExpect(status().isForbidden());
    }

    @Test
    void adminsDeleteAUserTogetherWithAllTheirData() throws Exception {
        TestUser admin = createUser("boss", "ADMIN");
        TestUser member = createUser("member", "USER");
        TestUser bystander = createUser("bystander", "USER");
        fillWithData(member);
        fillWithData(bystander);
        assertDataCounts(member.id(), 3, 1, 2, 1);

        deleteUser(admin.token(), member.id()).andExpect(status().isNoContent());

        assertDataCounts(member.id(), 0, 0, 0, 0);
        assertEquals(0L, jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM users WHERE id = ?", Long.class, member.id()));

        // Confirm that nobody else was touched
        assertDataCounts(bystander.id(), 3, 1, 2, 1);
        mockMvc.perform(get("/api/expenses").header("Authorization", "Bearer " + bystander.token()))
                .andExpect(status().isOk());

        // The deleted user's token no longer works
        mockMvc.perform(get("/api/expenses").header("Authorization", "Bearer " + member.token()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminsCannotDeleteThemselves() throws Exception {
        TestUser boss = createUser("boss", "ADMIN");

        deleteUser(boss.token(), boss.id())
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("You cannot delete your own account"));
    }

    @Test
    void adminsMustBeDemotedBeforeTheyCanBeDeleted() throws Exception {
        TestUser boss = createUser("boss", "ADMIN");
        TestUser other = createUser("other", "ADMIN");

        deleteUser(boss.token(), other.id())
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Demote this admin to a regular user before deleting them"));

        mockMvc.perform(put("/api/admin/users/" + other.id() + "/role")
                .header("Authorization", "Bearer " + boss.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("role", "USER"))))
                .andExpect(status().isOk());

        deleteUser(boss.token(), other.id()).andExpect(status().isNoContent());
    }

    @Test
    void unknownUsersAreNotFound() throws Exception {
        TestUser admin = createUser("boss", "ADMIN");

        deleteUser(admin.token(), 999_999_999L)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("User not found"));
    }
}
