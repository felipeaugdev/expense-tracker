package com.felipeaugdev.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.felipeaugdev.dto.BudgetResponse;
import com.felipeaugdev.exception.BadRequestException;
import com.felipeaugdev.exception.ResourceNotFoundException;
import com.felipeaugdev.exception.UnauthorizedException;
import com.felipeaugdev.model.Budget;
import com.felipeaugdev.model.Category;
import com.felipeaugdev.model.User;
import com.felipeaugdev.repository.BudgetRepository;
import com.felipeaugdev.repository.CategoryRepository;
import com.felipeaugdev.repository.ExpenseRepository;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;
    private final CategoryRepository categoryRepository;

    public BudgetService(BudgetRepository budgetRepository,
            ExpenseRepository expenseRepository,
            CategoryRepository categoryRepository) {

        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<BudgetResponse> getBudgetsForUser(User user) {
        if (user == null) {
            return List.of();
        }

        return budgetRepository.findByUserId(user.getId()).stream()
                .map(budget -> toResponse(budget, user))
                .collect(Collectors.toList());
    }

    private BigDecimal calculateSpent(User user, Category category, YearMonth month) {
        BigDecimal spent = expenseRepository.sumForUserAndCategory(
                user.getId(), category.getId(), month.atDay(1), month.atEndOfMonth());
        return spent != null ? spent : BigDecimal.ZERO;
    }

    public BudgetResponse createOrUpdateBudget(User user, String categoryName, BigDecimal amount) {
        if (user == null) {
            throw new UnauthorizedException("You must be logged in to set a budget");
        }

        Category category = categoryRepository.findVisibleByName(categoryName, user)
                .orElseThrow(() -> new BadRequestException("Category not found: " + categoryName));

        Budget budget = budgetRepository
                .findByUserIdAndCategoryId(user.getId(), category.getId())
                .orElse(new Budget(user, category, amount));

        budget.setAmount(amount);
        Budget saved = budgetRepository.save(budget);

        return toResponse(saved, user);
    }

    public void deleteBudget(User user, Long budgetId) {
        if (user == null) {
            throw new UnauthorizedException("You must be logged in to delete a budget");
        }

        Budget budget = budgetRepository.findById(budgetId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));

        if (!budget.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Budget not found");
        }

        budgetRepository.delete(budget);
    }

    private BudgetResponse toResponse(Budget budget, User user) {
        YearMonth currentMonth = YearMonth.now();
        BigDecimal spent = calculateSpent(user, budget.getCategory(), currentMonth);
        BigDecimal limit = budget.getAmount();
        BigDecimal remaining = limit.subtract(spent).max(BigDecimal.ZERO);

        double percentage = 0;
        if (limit.compareTo(BigDecimal.ZERO) > 0) {
            percentage = spent
                    .divide(limit, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue();
        }

        return new BudgetResponse(
                budget.getId(),
                budget.getCategory().getName(),
                limit,
                spent,
                remaining,
                percentage);
    }
}
