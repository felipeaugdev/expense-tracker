package com.felipeaugdev.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.felipeaugdev.dto.UserSummary;
import com.felipeaugdev.exception.ConflictException;
import com.felipeaugdev.exception.ForbiddenException;
import com.felipeaugdev.exception.ResourceNotFoundException;
import com.felipeaugdev.model.User;
import com.felipeaugdev.repository.BudgetRepository;
import com.felipeaugdev.repository.CategoryRepository;
import com.felipeaugdev.repository.ExpenseRepository;
import com.felipeaugdev.repository.RecurringExpenseRepository;
import com.felipeaugdev.repository.UserRepository;

@Service
public class AdminUserService {

    private static final Logger log = LoggerFactory.getLogger(AdminUserService.class);
    private static final int MAX_PAGE_SIZE = 100;
    private static final String ADMIN_ROLE = "ADMIN";

    private final UserRepository userRepository;
    private final ExpenseRepository expenseRepository;
    private final RecurringExpenseRepository recurringExpenseRepository;
    private final BudgetRepository budgetRepository;
    private final CategoryRepository categoryRepository;

    public AdminUserService(UserRepository userRepository,
            ExpenseRepository expenseRepository,
            RecurringExpenseRepository recurringExpenseRepository,
            BudgetRepository budgetRepository,
            CategoryRepository categoryRepository) {
        this.userRepository = userRepository;
        this.expenseRepository = expenseRepository;
        this.recurringExpenseRepository = recurringExpenseRepository;
        this.budgetRepository = budgetRepository;
        this.categoryRepository = categoryRepository;
    }

    public Page<UserSummary> listUsers(int page, int size) {
        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), MAX_PAGE_SIZE),
                Sort.by(Sort.Order.asc("username").ignoreCase()));

        return userRepository.findAll(pageable).map(UserSummary::from);
    }

    @Transactional
    public UserSummary changeRole(Long targetId, String newRole, User actingAdmin) {
        if (actingAdmin.getId().equals(targetId)) {
            throw new ForbiddenException("You cannot change your own role");
        }

        User target = userRepository.findById(targetId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        target.setRole(newRole);
        log.info("Admin '{}' change the role of user '{}' to {}",
                actingAdmin.getUsername(), target.getUsername(), newRole);

        return UserSummary.from(userRepository.save(target));
    }

    @Transactional
    public void deleteUser(Long targetId, User actingAdmin) {
        if (actingAdmin.getId().equals(targetId)) {
            throw new ForbiddenException("You cannot delete your own account");
        }

        User target = userRepository.findById(targetId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (ADMIN_ROLE.equals(target.getRole())) {
            throw new ConflictException("Demote this admin to a regular user before deleting them");
        }

        // Delete children first, parents last
        int expenses = expenseRepository.deleteAllByUserId(targetId);
        int recurring = recurringExpenseRepository.deleteAllByUserId(targetId);
        int budgets = budgetRepository.deleteAllByUserId(targetId);
        int categories = categoryRepository.deleteAllByUserId(targetId);
        userRepository.delete(target);

        log.info("Admin '{}' deleted user '{}' ({} expenses, {} recurring expenses, {} budgets, {} custom categories)",
                actingAdmin.getUsername(), target.getUsername(), expenses, recurring, budgets, categories);
    }
}
