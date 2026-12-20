package com.felipeaugdev.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.felipeaugdev.model.Category;
import com.felipeaugdev.model.User;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    Optional<Category> findByNameAndUserIsNull(String name);

    Optional<Category> findByNameAndUserId(String name, Long userId);

    default Optional<Category> findVisibleByName(String name, User user) {
        Optional<Category> system = findByNameAndUserIsNull(name);
        if (system.isPresent() || user == null) {
            return system;
        }
        return findByNameAndUserId(name, user.getId());
    }

    List<Category> findByUserIsNull();

    List<Category> findByUserId(Long userId);

    List<Category> findByUserIsNullOrUserId(Long userId);

    @Modifying
    @Query("DELETE FROM Category c WHERE c.user.id = :userId")
    int deleteAllByUserId(@Param("userId") Long userId);
}
