package com.sample.lyra.repository;

import com.sample.lyra.entity.ResourceCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ResourceCategoryRepository
        extends JpaRepository<ResourceCategory, Long> {

    Optional<ResourceCategory> findByCategoryNameIgnoreCase(
            String categoryName);

    boolean existsByCategoryNameIgnoreCase(String categoryName);
}