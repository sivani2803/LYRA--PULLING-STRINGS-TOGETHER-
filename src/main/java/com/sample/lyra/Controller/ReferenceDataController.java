package com.sample.lyra.Controller;

import java.util.List;

import com.sample.lyra.repository.ResourceCategoryRepository;
import com.sample.lyra.repository.ServiceAreaRepository;

import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reference")
public class ReferenceDataController {

    private final ResourceCategoryRepository categoryRepository;

    private final ServiceAreaRepository serviceAreaRepository;

    public ReferenceDataController(
            ResourceCategoryRepository categoryRepository,
            ServiceAreaRepository serviceAreaRepository) {

        this.categoryRepository = categoryRepository;
        this.serviceAreaRepository = serviceAreaRepository;
    }

    // Retrieve all resource categories

    @GetMapping("/resource-categories")
    public List<CategoryResponse> getResourceCategories() {

        return categoryRepository
                .findAll(Sort.by("id"))
                .stream()
                .map(category -> new CategoryResponse(
                        category.getId(),
                        category.getCategoryName(),
                        category.getUnit(),
                        category.isPerishable()
                ))
                .toList();
    }

    // Retrieve all service areas

    @GetMapping("/service-areas")
    public List<AreaResponse> getServiceAreas() {

        return serviceAreaRepository
                .findAll(Sort.by("id"))
                .stream()
                .map(area -> new AreaResponse(
                        area.getId(),
                        area.getAreaName(),
                        area.getDistrict(),
                        area.getState()
                ))
                .toList();
    }

    // Resource Category DTO

    public record CategoryResponse(
            Long id,
            String categoryName,
            String unit,
            boolean perishable
    ) {
    }

    // Service Area DTO

    public record AreaResponse(
            Long id,
            String areaName,
            String district,
            String state
    ) {
    }
}