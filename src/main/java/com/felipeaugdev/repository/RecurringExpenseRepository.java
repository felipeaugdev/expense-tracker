package com.felipeaugdev.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.felipeaugdev.model.RecurringExpense;
import com.felipeaugdev.model.User;

@Repository
public interface RecurringExpenseRepository extends JpaRepository<RecurringExpense, Long> {

    List<RecurringExpense> findByActiveTrueAndNextOccurrenceDateLessThanEqual(LocalDate date);

    List<RecurringExpense> findByUserAndActiveTrue(User user);

    List<RecurringExpense> findByUserIsNullAndActiveTrue();
}
