package com.felipeaugdev.controller;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.felipeaugdev.dto.ExpenseCreateRequest;
import com.felipeaugdev.dto.ExpenseResponse;
import com.felipeaugdev.dto.ExpenseUpdateRequest;
import com.felipeaugdev.dto.ImportResult;
import com.felipeaugdev.dto.MonthOverMonthReport;
import com.felipeaugdev.dto.PageResponse;
import com.felipeaugdev.exception.BadRequestException;
import com.felipeaugdev.model.Expense;
import com.felipeaugdev.model.User;
import com.felipeaugdev.service.ExpenseService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    private static final Map<String, String> SORTABLE_FIELDS = Map.of(
            "date", "date",
            "amount", "amount",
            "description", "description",
            "category", "category.name",
            "id", "id");

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    /**
     * Helper that returns the currently authenticated User,
     * or null when the request is from a guest.
     */
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof User) {
            return (User) principal;
        }
        return null;
    }

    @GetMapping
    public PageResponse<ExpenseResponse> getExpenses(
            @RequestParam(defaultValue = "0") int days,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "date,desc") String sort) {

        String[] sortParts = sort.split(",");
        String sortField = sortParts[0];
        String sortDirection = sortParts.length > 1 ? sortParts[1] : "desc";

        var direction = sortDirection.equalsIgnoreCase("asc")
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;

        String property = SORTABLE_FIELDS.getOrDefault(sortField, "date");
        Sort.Order primary = new Sort.Order(direction, Objects.requireNonNull(property));
        if (property.equals("description") || property.equals("category.name")) {
            primary = primary.ignoreCase();
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(primary, Sort.Order.desc("id")));

        return PageResponse.from(
                expenseService.getExpenses(days, getCurrentUser(), pageable).map(ExpenseResponse::from));

    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExpenseResponse addExpense(@Valid @RequestBody ExpenseCreateRequest request) {
        Expense saved = expenseService.addExpense(
                request.getAmount(),
                request.getDescription(),
                request.getCategory(),
                getCurrentUser(),
                request.isRecurring(),
                request.getFrequencyDays(),
                null);
        return ExpenseResponse.from(saved);
    }

    @PutMapping("/{id}")
    public ExpenseResponse updateExpense(
            @PathVariable int id,
            @Valid @RequestBody ExpenseUpdateRequest request) {

        Expense updated = expenseService.updateExpense(id, request, getCurrentUser());
        return ExpenseResponse.from(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(
            @PathVariable int id,
            @RequestParam(defaultValue = "false") boolean stopRecurring) {

        boolean deleted = expenseService.deleteExpense(id, getCurrentUser(), stopRecurring);
        if (deleted) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/category-totals")
    public Map<String, BigDecimal> getCategoryTotals(@RequestParam(defaultValue = "0") int days) {
        return expenseService.getTotalExpensesByCategory(days, getCurrentUser());
    }

    @GetMapping("/monthly-report")
    public MonthOverMonthReport getMonthlyReport() {
        return expenseService.getMonthOverMonthReport(getCurrentUser());
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportExpenses() {
        User currentUser = getCurrentUser();
        List<Expense> expenses = expenseService.getExpensesForExport(currentUser);

        StringBuilder csv = new StringBuilder();
        csv.append("Date,Description,Category,Amount\n");

        for (Expense expense : expenses) {
            csv.append(expense.getDate()).append(",")
                    .append(escapeCsv(expense.getDescription())).append(",")
                    .append(escapeCsv(expense.getCategory().getName())).append(",")
                    .append(expense.getAmount()).append("\n");
        }

        byte[] csvBytes = csv.toString().getBytes(StandardCharsets.UTF_8);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"expenses.csv\"");

        return new ResponseEntity<>(csvBytes, headers, HttpStatus.OK);
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ImportResult importExpenses(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }

        String content = new String(file.getBytes(), StandardCharsets.UTF_8);
        return expenseService.importFromCsv(content, getCurrentUser());
    }

    private String escapeCsv(String value) {
        if (value == null)
            return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
