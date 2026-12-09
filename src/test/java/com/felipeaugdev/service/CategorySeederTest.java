package com.felipeaugdev.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.felipeaugdev.model.Category;
import com.felipeaugdev.repository.CategoryRepository;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
public class CategorySeederTest {

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private CategorySeeder categorySeeder;

    @Test
    void testRunSeedsAllDefaultsWhenRepositoryIsEmpty() {
        when(categoryRepository.findByNameAndUserIsNull(anyString())).thenReturn(Optional.empty());

        categorySeeder.run();

        ArgumentCaptor<Category> captor = ArgumentCaptor.forClass(Category.class);
        verify(categoryRepository, times(8)).save(captor.capture());

        List<String> savedNames = captor.getAllValues().stream()
                .map(Category::getName)
                .toList();

        List<String> expectedNames = List.of(
                "FOOD", "TRANSPORTATION", "UTILITIES", "HOUSING",
                "ENTERTAINMENT", "HEALTHCARE", "SHOPPING", "OTHER");

        assertEquals(expectedNames, savedNames);
    }

    @Test
    void testRunSkipsExistingCategories() {
        when(categoryRepository.findByNameAndUserIsNull("FOOD")).thenReturn(Optional.of(new Category("FOOD")));
        when(categoryRepository.findByNameAndUserIsNull(argThat(name -> !"FOOD".equals(name))))
                .thenReturn(Optional.empty());

        categorySeeder.run();

        ArgumentCaptor<Category> captor = ArgumentCaptor.forClass(Category.class);
        verify(categoryRepository, times(7)).save(captor.capture());

        List<String> savedNames = captor.getAllValues().stream()
                .map(Category::getName)
                .toList();

        assertFalse(savedNames.contains("FOOD"));
        assertTrue(savedNames.contains("TRANSPORTATION"));
        assertTrue(savedNames.contains("OTHER"));
    }

    @Test
    void testRunDoesNothingWhenAllCategoriesAlreadyExist() {
        when(categoryRepository.findByNameAndUserIsNull(anyString()))
                .thenAnswer(invocation -> Optional.of(new Category(invocation.getArgument(0))));

        categorySeeder.run();

        verify(categoryRepository, never()).save(any(Category.class));
    }
}
